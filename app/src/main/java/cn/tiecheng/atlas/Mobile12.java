package cn.tiecheng.atlas;

import android.app.*;
import android.content.*;
import android.os.*;
import android.provider.CalendarContract;
import android.speech.RecognizerIntent;
import android.view.WindowManager;
import android.widget.Toast;
import java.io.OutputStream;
import org.json.JSONObject;

/** User-initiated intents only. No calendar read/write, contacts or audio permission. */
public final class Mobile12 extends BroadcastReceiver {
    static final int SPEECH=764, FILE=765;
    static void toast(Activity a,String s){ Toast.makeText(a,s,Toast.LENGTH_LONG).show(); }
    static String status(Context c){
        try {
            ActivityManager m=(ActivityManager)c.getSystemService(Context.ACTIVITY_SERVICE);
            ActivityManager.MemoryInfo mi=new ActivityManager.MemoryInfo();
            m.getMemoryInfo(mi);
            PowerManager power=(PowerManager)c.getSystemService(Context.POWER_SERVICE);
            return new JSONObject().put("allowed",DepartureReminder.allowed(c))
                .put("restricted",Build.VERSION.SDK_INT>=28 && m.isBackgroundRestricted())
                .put("save",power.isPowerSaveMode()).put("low",mi.lowMemory)
                .put("optimized",!power.isIgnoringBatteryOptimizations(c.getPackageName()))
                .put("available",mi.availMem/1048576).put("sdk",Build.VERSION.SDK_INT)
                .put("test",c.getSharedPreferences("health12",0).getLong("posted",0)).toString();
        }catch(Exception e){return "{}";}
    }
    static void calendar(Activity a,String raw){
        try{
            if(raw==null||raw.length()>1500)throw new IllegalArgumentException();
            JSONObject j=new JSONObject(raw);
            long s=j.getLong("start"),e=j.getLong("end");
            if(s<0||e<=s||e-s>7*86400000L||e>4102444800000L)throw new IllegalArgumentException();
            Intent i=new Intent(Intent.ACTION_INSERT,CalendarContract.Events.CONTENT_URI)
                .putExtra(CalendarContract.Events.TITLE,j.getString("title"))
                .putExtra(CalendarContract.Events.EVENT_LOCATION,j.getString("from"))
                .putExtra(CalendarContract.Events.DESCRIPTION,"铁程 · 北京时间，行程变更后请重新核对提醒。")
                .putExtra(CalendarContract.Events.EVENT_TIMEZONE,"Asia/Shanghai")
                .putExtra(CalendarContract.EXTRA_EVENT_BEGIN_TIME,s)
                .putExtra(CalendarContract.EXTRA_EVENT_END_TIME,e);
            a.startActivity(i);
        }catch(Exception err){toast(a,"未打开日历，可另存带提醒的日历文件");}
    }
    static void brightness(Activity a,boolean quiet){
        WindowManager.LayoutParams p=a.getWindow().getAttributes();
        p.screenBrightness=quiet?.07f:WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE;
        a.getWindow().setAttributes(p);
    }
    static void voice(Activity a){
        try{a.startActivityForResult(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
          .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
          .putExtra(RecognizerIntent.EXTRA_LANGUAGE,"zh-CN")
          .putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE,true)
          .putExtra(RecognizerIntent.EXTRA_PROMPT,"说出铁路出行需求"),SPEECH);}
        catch(Exception e){toast(a,"此设备未提供语音输入，可用键盘输入");}
    }
    static void write(Activity a,android.net.Uri out,String data){
        if(out==null || !"content".equals(out.getScheme())||data==null||data.length()>4096)return;
        new Thread(()->{
            try(OutputStream stream=a.getContentResolver().openOutputStream(out,"wt")){
                stream.write(data.getBytes("UTF-8"));
                a.runOnUiThread(()->toast(a,"已导出，请在日历中导入并核对提醒"));
            }catch(Exception e){a.runOnUiThread(()->toast(a,"日历文件未保存，请重试"));}
        },"rail-calendar").start();
    }
    static boolean test(Context c){
        try{
            if(!DepartureReminder.allowed(c))return false;
            PendingIntent p=PendingIntent.getBroadcast(c,764,new Intent(c,Mobile12.class),
                  PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
            ((AlarmManager)c.getSystemService(Context.ALARM_SERVICE)).setAndAllowWhileIdle(
                AlarmManager.ELAPSED_REALTIME_WAKEUP,SystemClock.elapsedRealtime()+10000L,p);
            return true;
        }catch(Exception e){return false;}
    }
    @Override public void onReceive(Context c,Intent i){
        try{
            if(!DepartureReminder.allowed(c))return;
            Notification n=new Notification.Builder(c,DepartureReminder.CHANNEL)
                .setSmallIcon(android.R.drawable.ic_lock_idle_alarm).setContentTitle("铁程 · 提醒测试")
                .setContentText("系统已触发测试提醒。未改动任何行程。")
                .setContentIntent(PendingIntent.getActivity(c,764,new Intent(c,Main.class),PendingIntent.FLAG_IMMUTABLE))
                .setAutoCancel(true).build();
            DepartureReminder.notifications(c).notify("test12",764,n);
            c.getSharedPreferences("health12",0).edit().putLong("posted",System.currentTimeMillis()).apply();
        }catch(Exception ignored){}
    }
}
