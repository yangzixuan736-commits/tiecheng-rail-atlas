package cn.tiecheng.atlas;
import android.Manifest;
import android.app.Activity;
import android.location.*;
import android.content.pm.PackageManager;
import android.os.*;
import android.webkit.WebView;
import org.json.JSONObject;

/** Explicit, foreground-only satellite fixes. No last-known/network fallback. */
final class JourneyGps13 implements LocationListener {
    private final Activity host;
    private final WebView web;
    private final LocationManager manager;
    private boolean waiting, active, foreground;
    JourneyGps13(Activity a,WebView w){host=a;web=w;manager=a.getSystemService(LocationManager.class);}
    private void send(String value){
        web.evaluateJavascript("window.fix13&&window.fix13("+value+")",null);
    }
    private boolean allowed(){
        return host.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)==PackageManager.PERMISSION_GRANTED;
    }
    void resume(){foreground=true;}
    void pause(){
        foreground=false;
        if(active){stop();send("\"paused\"");}
    }
    void stop(){
        waiting=false;
        if(active)try{manager.removeUpdates(this);}catch(RuntimeException ignored){}
        active=false;
    }
    void permitted(){
        if(!waiting)return;
        waiting=false;
        if(!allowed())send("\"denied\"");
        else if(foreground || host.hasWindowFocus())listen();
        else web.post(()->{if(foreground)listen();else send("\"paused\"");});
    }
    void start(){
        if(!foreground||active||waiting)return;
        if(!allowed()){
            waiting=true;
            try{host.requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION,Manifest.permission.ACCESS_FINE_LOCATION},613);}
            catch(RuntimeException e){waiting=false;send("\"denied\"");}
        }else listen();
    }
    private void listen(){
        try{
            if(manager==null||!manager.isProviderEnabled(LocationManager.GPS_PROVIDER)){send("\"disabled\"");return;}
            manager.requestLocationUpdates(LocationManager.GPS_PROVIDER,2000,0,this,Looper.getMainLooper());
            active=true;
        }catch(RuntimeException e){send("\"disabled\"");}
    }
    @Override public void onLocationChanged(Location l){
        if(!active||!foreground||!l.hasAccuracy())return;
        long age=(SystemClock.elapsedRealtimeNanos()-l.getElapsedRealtimeNanos())/1000000;
        if(age>12000||age<0)return;
        try{
            JSONObject p=new JSONObject().put("t",System.currentTimeMillis()-age).put("lat",l.getLatitude())
              .put("lon",l.getLongitude()).put("acc",l.getAccuracy());
            if(l.hasSpeed()&&(!l.hasSpeedAccuracy()||l.getSpeedAccuracyMetersPerSecond()<=5))p.put("speed",l.getSpeed()*3.6);
            if(l.hasBearing())p.put("bearing",l.getBearing());
            if(l.hasAltitude()&&l.hasVerticalAccuracy()&&l.getVerticalAccuracyMeters()<=30)p.put("alt",l.getAltitude());
            send(p.toString());
        }catch(Exception ignored){}
    }
    @Override public void onProviderDisabled(String p){if(active){stop();send("\"disabled\"");}}
    @Override public void onProviderEnabled(String p){}
    @Override public void onStatusChanged(String p,int s,Bundle b){}
}
