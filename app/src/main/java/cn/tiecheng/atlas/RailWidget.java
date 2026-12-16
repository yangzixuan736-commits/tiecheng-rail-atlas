package cn.tiecheng.atlas;

import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.net.Uri;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONObject;

/** One explicitly selected card. No account, key, photo or companion data. */
public final class RailWidget extends AppWidgetProvider {
    private static final String REFRESH="cn.tiecheng.atlas.WIDGET_REFRESH";
    private static final String CHANNEL="trip_pin_v1";
    private static final int NOTICE=9409;
    private static SharedPreferences prefs(Context c){
        return c.getSharedPreferences("rail-widget09",Context.MODE_PRIVATE);
    }
    private static int res(Context c,String type,String name){
        return c.getResources().getIdentifier(name,type,c.getPackageName());
    }
    private static int id(Context c,String name){return res(c,"id","widget_"+name);}
    private static ComponentName component(Context c){return new ComponentName(c,RailWidget.class);}
    static boolean request(Context c){
        try{
            AppWidgetManager m=AppWidgetManager.getInstance(c);
            return m.isRequestPinAppWidgetSupported() && m.requestPinAppWidget(component(c),null,null);
        }catch(RuntimeException e){return false;}
    }
    static synchronized boolean update(Context c,String raw){
        if(raw==null||raw.length()>2200)return false;
        try{
            JSONObject r=new JSONObject(raw);
            if(r.length()>0){
                if(!r.getString("id").matches("[1-9][0-9]{0,15}")||r.getLong("dep")<1L)return false;
                if(r.getString("route").length()>170||r.getString("train").length()>24)return false;
                String[] allowed=r.has("eta")?
                    new String[]{"id","train","dep","arr","route","when","seat","lock","eta","expires"}:
                    new String[]{"id","train","dep","arr","route","when","seat","lock"};
                if(r.length()!=allowed.length || !(r.get("lock") instanceof Boolean))return false;
                for(String field:allowed)if(!r.has(field))return false;
            }
            prefs(c).edit().putString("card",r.toString()).apply();
            render(c);
            return true;
        }catch(Exception e){return false;}
    }
    static String phase(long now,long dep,long arr){
        return now<dep?"距发车":now<arr?"距到达":"已过计划时间";
    }
    static long boundary(long now,long dep,long arr){
        return now<dep?dep:(now<arr?arr:0L);
    }
    private static synchronized void render(Context c)throws Exception{
        JSONObject r=new JSONObject(prefs(c).getString("card","{}"));
        String key=r.optString("id");
        boolean empty=key.isEmpty();
        long now=System.currentTimeMillis(),dep=r.optLong("dep"),arr=r.optLong("arr");
        long expires=r.optLong("expires"),eta=r.optLong("eta");
        boolean adjusted=expires>now&&eta>arr&&arr>dep;
        if(adjusted)arr=eta;
        long next=boundary(now,dep,arr);
        String phase=adjusted&&now>=dep?(now<arr?"距预计到达":"已过预计时间"):phase(now,dep,arr);
        String title=empty?"铁程 · 我的行程":r.optString("train")+" · "+phase;
        String route=empty?"选择一张乘车卡":r.getString("route");
        String note=empty?"在乘车卡中打开「桌面与锁屏」":r.optString("when");
        String seat=r.optString("seat","");
        Intent i=new Intent(c,Main.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP|Intent.FLAG_ACTIVITY_CLEAR_TOP);
        if(!empty)i.setAction(DepartureReminder.OPEN).setData(Uri.parse("tiecheng://card/"+key));
        PendingIntent open=PendingIntent.getActivity(c,NOTICE,i,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
        RemoteViews v=new RemoteViews(c.getPackageName(),res(c,"layout","train_widget"));
        v.setTextViewText(id(c,"service"),title);
        v.setTextViewText(id(c,"route"),route);
        v.setTextViewText(id(c,"note"),note+(seat.length()>0?"　"+seat:""));
        v.setOnClickPendingIntent(id(c,"box"),open);
        int timer=id(c,"timer");
        v.setViewVisibility(timer,next>0?View.VISIBLE:View.GONE);
        v.setChronometerCountDown(timer,true);
        v.setChronometer(timer,SystemClock.elapsedRealtime()+Math.max(0L,next-now),null,next>0);
        AppWidgetManager.getInstance(c).updateAppWidget(component(c),v);
        AlarmManager a=c.getSystemService(AlarmManager.class);
        PendingIntent p=PendingIntent.getBroadcast(c,NOTICE,new Intent(c,RailWidget.class).setAction(REFRESH),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
        a.cancel(p);
        long refresh=adjusted?Math.min(expires,next):next;
        if(refresh>0)a.setAndAllowWhileIdle(AlarmManager.RTC,refresh,p);
        NotificationManager m=c.getSystemService(NotificationManager.class);
        if(next==0||!r.optBoolean("lock")||!m.areNotificationsEnabled()){m.cancel(NOTICE);return;}
        NotificationChannel channel=new NotificationChannel(CHANNEL,"锁屏乘车卡",NotificationManager.IMPORTANCE_LOW);
        channel.setShowBadge(false);m.createNotificationChannel(channel);
        Notification.Builder n=new Notification.Builder(c,CHANNEL).setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle(title+" · "+route).setContentText(note).setContentIntent(open)
            .setWhen(next).setUsesChronometer(true).setChronometerCountDown(true).setVisibility(Notification.VISIBILITY_PUBLIC)
            .setOnlyAlertOnce(true).setOngoing(true).setTimeoutAfter(Math.max(1000,refresh-now));
        m.notify(NOTICE,n.build());
    }
    @Override public void onReceive(Context c,Intent i){
        // Only system actions or a private explicit PendingIntent reach this receiver.
        try{render(c);}catch(Exception ignored){}
    }
}
