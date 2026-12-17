package cn.tiecheng.atlas;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import java.util.HashSet;
import java.util.UUID;
import cn.tiecheng.atlas.ReminderPolicy.Step;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

public class DepartureReminder extends BroadcastReceiver {
    static final String CHANNEL = "departures";
    static final String OPEN = "cn.tiecheng.atlas.OPEN_CARD";
    private static final String FIRE = "cn.tiecheng.atlas.REMIND";

    private static SharedPreferences store(Context c) {
        return c.getSharedPreferences("departure-reminders", Context.MODE_PRIVATE);
    }

    static NotificationManager notifications(Context c) {
        NotificationManager manager = c.getSystemService(NotificationManager.class);
        manager.createNotificationChannel(new NotificationChannel(CHANNEL, "乘车提醒", NotificationManager.IMPORTANCE_HIGH));
        return manager;
    }

    static boolean allowed(Context c) {
        NotificationManager manager = notifications(c);
        NotificationChannel channel = manager.getNotificationChannel(CHANNEL);
        return manager.areNotificationsEnabled() && channel!=null && channel.getImportance()!=NotificationManager.IMPORTANCE_NONE;
    }

    private static PendingIntent alarmIntent(Context c, String id, long target, String generation, int flags) {
        Intent i = new Intent(c, DepartureReminder.class).setAction(FIRE)
            .setData(Uri.parse("tiecheng://reminder/"+id)).putExtra("target",target)
            .putExtra("generation",generation);
        return PendingIntent.getBroadcast(c,0,i,flags | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void cancel(Context c, String id) {
        PendingIntent task=alarmIntent(c,id,0,"",PendingIntent.FLAG_NO_CREATE);
        if (task!=null) {
            c.getSystemService(AlarmManager.class).cancel(task);
            task.cancel();
        }
        notifications(c).cancel(id,1);
    }

    private static JSONObject load(Context c,String id) throws JSONException {
        return new JSONObject(store(c).getString(id,"{}"));
    }

    private static void save(Context c,String id,JSONObject row,String status) throws JSONException {
        row.put("status",status);
        if (!store(c).edit().putString(id,row.toString()).commit()) throw new IllegalStateException("storage");
    }

    static long departure(String day,String time) {
        return ReminderPolicy.at(day,time);
    }

    private static long expires(JSONObject row) throws JSONException {
        return Math.min(row.getLong("departure"),row.optLong("expires",Long.MAX_VALUE));
    }

    private static String schedule(Context c,String id,JSONObject row,boolean restore) throws JSONException {
        long now=System.currentTimeMillis(), target=row.getLong("target");
        String status;
        Step plan=ReminderPolicy.plan(now,target,expires(row),restore,allowed(c));
        if (plan==Step.LATE) status="late";
        else if (plan==Step.BLOCKED) status="blocked";
        else {
            AlarmManager alarms=c.getSystemService(AlarmManager.class);
            String generation=UUID.randomUUID().toString();
            row.put("generation",generation);
            PendingIntent task=alarmIntent(c,id,target,generation,PendingIntent.FLAG_UPDATE_CURRENT);
            long when=Math.max(target,now+300);
            boolean exact=Build.VERSION.SDK_INT<31 || alarms.canScheduleExactAlarms();
            if (exact) {
                try {
                    alarms.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,when,task);
                } catch (SecurityException revoked) {
                    // Permission may change between checking and scheduling.
                    exact=false;
                }
            }
            if (!exact) {
                alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,when,task);
            }
            status=exact?"exact":"approx";
        }
        save(c,id,row,status);
        return status;
    }

    static synchronized String reconcile(Context c,String json) {
        JSONObject statuses=new JSONObject();
        try {
            JSONArray rows=new JSONArray(json);
            HashSet<String> stale=new HashSet<>(store(c).getAll().keySet());
            for (int i=0;i<rows.length();i++) {
                JSONObject input=rows.getJSONObject(i);
                String id=input.optString("id");
                if (!ReminderPolicy.valid(id,input.optDouble("lead",Double.NaN))) continue;
                int lead=input.optInt("lead");
                try {
                    long dep=departure(input.getString("day"),input.getString("dep"));
                    JSONObject row=new JSONObject().put("departure",dep).put("target",dep-lead*60000L)
                        .put("dep",input.getString("dep")).put("from",input.getString("from"))
                        .put("train",input.optString("train")).put("change",id.startsWith("a")&&input.optBoolean("change",false));
                    if(id.startsWith("l")){
                        long expires=input.getLong("expires");
                        if(expires<=row.getLong("target")||expires>System.currentTimeMillis()+10800000L)continue;
                        row.put("expires",expires);
                    }
                    JSONObject old=load(c,id);
                    String status=old.optString("status","");
                    boolean same=old.optLong("target")==row.getLong("target") && old.optLong("departure")==dep
                        && old.optBoolean("change",false)==row.optBoolean("change",false)
                        && old.optLong("expires")==row.optLong("expires")
                        && old.optString("from").equals(row.optString("from")) && old.optString("train").equals(row.optString("train"));
                    boolean pending="exact".equals(status)||"approx".equals(status);
                    stale.remove(id);
                    if (!same || (pending&&!allowed(c)) || ("blocked".equals(status)&&allowed(c)) || "error".equals(status)) {
                        cancel(c,id);
                        status=schedule(c,id,row,false);
                    } else if (pending && expires(row)<=System.currentTimeMillis()) {
                        cancel(c,id); save(c,id,row,"late"); status="late";
                    } else if (pending && alarmIntent(c,id,0,"",PendingIntent.FLAG_NO_CREATE)==null) {
                        status=schedule(c,id,row,true);
                    }
                    statuses.put(id,status);
                } catch(Exception e) {
                    cancel(c,id); store(c).edit().remove(id).commit(); statuses.put(id,"error");
                }
            }
            for(String id:stale) {cancel(c,id);store(c).edit().remove(id).commit();}
        } catch(Exception e) {return "{}";}
        return statuses.toString();
    }

    @Override public void onReceive(Context c,Intent intent) {
        PendingResult result=goAsync();
        Context app=c.getApplicationContext();
        new Thread(()->{
            try { handleReminder(app,intent); }
            finally { result.finish(); }
        },"rail-reminder").start();
    }

    private static void handleReminder(Context c,Intent intent) {
        if(LiveJourney17.handle(c,intent))return;
        synchronized(DepartureReminder.class) {
            if (FIRE.equals(intent.getAction()) && intent.getData()!=null) {
                String id=intent.getData().getLastPathSegment();
                if(id==null)return;
                try {
                    JSONObject row=load(c,id);
                    String status=row.optString("status");
                    boolean pending="exact".equals(status)||"approx".equals(status);
                    if (!pending || intent.getLongExtra("target",-1)!=row.getLong("target"))return;
                    long target=row.getLong("target"),now=System.currentTimeMillis();
                    String received=intent.getStringExtra("generation");
                    Step step=ReminderPolicy.fire(now,target,expires(row),pending,row.optString("generation",""),
                        received==null?"":received,allowed(c));
                    if (step==Step.SKIP)return;
                    if (step==Step.LATE) {save(c,id,row,"late");return;}
                    if (step==Step.BLOCKED) {save(c,id,row,"blocked");return;}
                    if (step==Step.ARM) {schedule(c,id,row,true);return;}
                    boolean adjusted=id.startsWith("l"),arrival=id.startsWith("a")||adjusted,scene=id.startsWith("s"),sale=id.startsWith("p");
                    boolean waiting=id.startsWith("w");
                    boolean leave=id.startsWith("d"),transfer=id.startsWith("t");
                    boolean change=arrival&&row.optBoolean("change",false);
                    String title=waiting?"铁程 · 候补即将截止":sale?"铁程 · 车票开售":scene?"铁程 · 车窗风景":change?"铁程 · 换座提醒":arrival?"铁程 · 到站提醒":"铁程 · 出发提醒";
                    if(adjusted)title="铁程 · 预计到站提醒";
                    if(leave)title="铁程 · 出门提醒";
                    if(transfer)title="铁程 · 换乘提醒";
                    Intent open=new Intent(c,Main.class).setAction(OPEN).setData(Uri.parse("tiecheng://card/"+ReminderPolicy.card(id)))
                        .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
                    PendingIntent tap=PendingIntent.getActivity(c,0,open,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
                    String train=row.optString("train");
                    String station=row.getString("from");
                    if(!station.endsWith("站")) station+="站";
                    String text=station+" · "+(train.isEmpty()?"车次待填":train)+" · "+row.getString("dep")+(arrival?" 计划到达":" 发车");
                    if(adjusted)text=station+" · "+train+" · "+row.getString("dep")+" 预计到达，按手动晚点记录估算，请听车内广播";
                    else if(change)text+=" · 分段购票，请核对下一段车次、车厢和座位，按票面换座";
                    else if(arrival)text+=" · 下车前检查行李架、座椅袋、证件、耳机和充电器";
                    if(sale)text=station+" · "+row.getString("dep")+" 起售，请打开 12306 核对并购票";
                    if(waiting)text=station+" · "+train+" · "+row.getString("dep")+" 截止，请在 12306 核实兑现结果和备用票";
                    if(scene)text=row.getString("from")+" · 预计 "+row.getString("dep")+" 附近经过，按计划估算";
                    if(leave||transfer) {
                        text=station+" · "+(train.isEmpty()?"车次待填":train)+" · 北京时间 "+
                            ReminderPolicy.label(row.getLong("departure"))+" 计划发车";
                        if(transfer)text+=" · 请核对下一段车站与停检时间";
                        else text+=" · 计划 "+ReminderPolicy.label(target)+" 出门";
                    }
                    if(ReminderPolicy.delayed(now,target))
                        text="提醒延迟 · 原定北京时间 "+ReminderPolicy.label(target)+" · "+text;
                    Notification hidden=new Notification.Builder(c,CHANNEL).setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                        .setContentTitle(title).setContentText("解锁后查看乘车卡").build();
                    Notification n=new Notification.Builder(c,CHANNEL).setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                        .setContentTitle(title).setContentText(text).setContentIntent(tap)
                        .setStyle(new Notification.BigTextStyle().bigText(arrival||scene||sale||waiting||transfer?text:text+"\n出行检查 · 核对出发站、证件、充电器和随身行李"))
                        .setVisibility(Notification.VISIBILITY_PRIVATE).setPublicVersion(hidden)
                        .setAutoCancel(true).setShowWhen(true).setTimeoutAfter(Math.max(1000,expires(row)-System.currentTimeMillis())).build();
                    notifications(c).notify(id,1,n);
                    save(c,id,row,"sent");
                } catch(Exception ignored) {}
            } else if (Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction()) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(intent.getAction())
                       || Intent.ACTION_TIME_CHANGED.equals(intent.getAction()) || Intent.ACTION_TIMEZONE_CHANGED.equals(intent.getAction())) {
                for(String id:store(c).getAll().keySet()) {
                    try {
                        JSONObject row=load(c,id);
                        String status=row.optString("status");
                        boolean pending="exact".equals(status)||"approx".equals(status);
                        if (pending||"blocked".equals(status)) {
                            cancel(c,id);
                            schedule(c,id,row,pending);
                        } else if ("sent".equals(status)&&expires(row)<=System.currentTimeMillis()) {
                            notifications(c).cancel(id,1);
                        }
                    } catch(Exception ignored) {}
                }
            }
        }
    }
}
