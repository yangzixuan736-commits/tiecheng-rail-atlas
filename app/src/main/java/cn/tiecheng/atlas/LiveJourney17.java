package cn.tiecheng.atlas;

import android.app.*;
import android.content.*;
import android.net.Uri;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.Locale;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

/** A single opt-in, silent card. The system counts down without a running service. */
final class LiveJourney17 {
    private static final String CHANNEL="journey17", UPDATE="cn.tiecheng.atlas.LIVE17", STOP=UPDATE+".STOP";
    private static final int ID=1708;
    private static SharedPreferences store(Context c) {
        return c.getSharedPreferences(CHANNEL,Context.MODE_PRIVATE);
    }
    private static PendingIntent action(Context c,String name) {
        return PendingIntent.getBroadcast(c,ID,new Intent(c,DepartureReminder.class).setAction(name),
            PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
    }
    private static String stop(Context c,String status) {
        store(c).edit().remove("active").apply();
        c.getSystemService(AlarmManager.class).cancel(action(c,UPDATE));
        c.getSystemService(NotificationManager.class).cancel(ID);
        return status;
    }
    private static String local(long when,long now) {
        ZoneId zone=ZoneId.of("Asia/Shanghai");
        boolean today=Instant.ofEpochMilli(when).atZone(zone).toLocalDate().equals(Instant.ofEpochMilli(now).atZone(zone).toLocalDate());
        return DateTimeFormatter.ofPattern(today?"HH:mm":"MM-dd HH:mm",Locale.ROOT).withZone(zone).format(Instant.ofEpochMilli(when));
    }
    private static String name(JSONObject j,String key) {
        String s=j.optString(key).replaceAll("[\\p{Cntrl}\\p{Cf}]","");
        return s.substring(0,Math.min(s.length(),24));
    }
    static synchronized String update(Context c,String payload) {
        try {
            if("stop".equals(payload))return stop(c,"off");
            String saved=store(c).getString("active","");
            if("?".equals(payload))return saved;
            if(payload==null||payload.length()>12000)return "bad";
            JSONObject j=new JSONObject(payload);
            String id=j.getString("id");
            long depart=j.getLong("depart"),plan=j.getLong("plan"),now=System.currentTimeMillis();
            long eta=j.getLong("eta"),expires=j.getLong("expires");
            if(!id.matches("[1-9][0-9]{0,15}")||plan<=depart||plan-depart>7*86400000L||
               eta<plan||eta-plan>86400000L||depart>now+86400000L)return stop(c,"bad");
            if(eta>plan&&now>=expires) {
                j.put("eta",plan).put("expires",0L);
                eta=plan;
            }
            if(now>=eta)return stop(c,"ended");
            NotificationManager manager=c.getSystemService(NotificationManager.class);
            manager.createNotificationChannel(new NotificationChannel(CHANNEL,"行程倒计时",NotificationManager.IMPORTANCE_LOW));
            if(!manager.areNotificationsEnabled()||manager.getNotificationChannel(CHANNEL).getImportance()==NotificationManager.IMPORTANCE_NONE)
                return stop(c,"blocked");
            boolean show=j.optBoolean("show"),late=eta>plan,waiting=now<depart;
            long end=late?Math.min(expires,eta):eta;
            long nextRefresh=waiting?depart:Math.min(end,now+600000L);
            String train=show?name(j,"train")+" · ":"铁程 · ";
            String title=train+(late?"距预计到达":"距计划到达");
            String text=(waiting?"发车 "+local(depart,now)+"  ·  ":"")+
                (show?name(j,"to")+" ":"")+local(eta,now)+(late?" 手动估算":" 计划到达");
            if(!waiting&&!late&&show) {
                JSONArray stops=j.optJSONArray("stops");
                for(int k=0;stops!=null&&k<stops.length();k++){
                    JSONObject row=stops.getJSONObject(k);
                    long t=row.getLong("at");
                    if(t>now&&t<plan) {
                        text="计划 "+local(t,now)+" "+name(row,"station")+"  ·  "+text;
                        nextRefresh=Math.min(nextRefresh,t);
                        break;
                    }
                }
            }
            int progress=(int)Math.max(0L,Math.min(100L,(now-depart)*100/(eta-depart)));
            Intent detail=new Intent(c,Main.class).setAction(DepartureReminder.OPEN).setData(Uri.parse("tiecheng://card/"+id))
                .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
            PendingIntent tap=PendingIntent.getActivity(c,ID,detail,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
            PendingIntent cancel=action(c,STOP);
            Notification n=new Notification.Builder(c,CHANNEL)
                .setSmallIcon(android.R.drawable.ic_lock_idle_alarm).setContentTitle(title).setContentText(text)
                .setContentIntent(tap).setDeleteIntent(cancel).setVisibility(Notification.VISIBILITY_PUBLIC)
                .setOnlyAlertOnce(true).setOngoing(true).setWhen(eta).setShowWhen(true)
                .setUsesChronometer(true).setChronometerCountDown(true).setTimeoutAfter(Math.max(1,end-now))
                .setProgress(100,progress,false).setStyle(new Notification.BigTextStyle().bigText(text+"\n按时间估算进度，实际到站请听广播"))
                .addAction(new Notification.Action.Builder(android.R.drawable.ic_menu_close_clear_cancel,"结束显示",cancel).build())
                .build();
            manager.notify(ID,n);
            if(!saved.equals(j.toString()))store(c).edit().putString("active",j.toString()).apply();
            // Non-wakeup updates only; Doze can delay the bar, never the system chronometer.
            AlarmManager alarm=c.getSystemService(AlarmManager.class);
            alarm.set(AlarmManager.RTC,Math.min(nextRefresh,end),action(c,UPDATE));
            return "on";
        } catch(Exception e){return stop(c,"error");}
    }
    static synchronized boolean handle(Context c,Intent i){
        String action=i.getAction();
        if(STOP.equals(action)){stop(c,"off");return true;}
        boolean tick=UPDATE.equals(action);
        if(tick||Intent.ACTION_BOOT_COMPLETED.equals(action)||Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)){
            String raw=store(c).getString("active","");
            if(!raw.isEmpty())update(c,raw);
        }
        return tick;
    }
}
