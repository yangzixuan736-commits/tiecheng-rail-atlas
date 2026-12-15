package cn.tiecheng.atlas;
import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.graphics.*;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;
import org.json.*;

/** No network or location. The app supplies a limited, explicitly opted-in snapshot. */
public class Panels13 extends AppWidgetProvider {
    public static final class Panel0 extends Panels13 {}
    public static final class Panel1 extends Panels13 {}
    public static final class Panel2 extends Panels13 {}
    public static final class Panel3 extends Panels13 {}
    public static final class Panel4 extends Panels13 {}
    static final String OPEN="cn.tiecheng.atlas.PANEL13";
    private static final Class<?>[] types={Panel0.class,Panel1.class,Panel2.class,Panel3.class,Panel4.class};
    private static final String[] names={"发车倒计时","今日行程","铁路足迹","每日列车","常用路线"};
    private static final String[][] models={{"CR400AF","复兴号 · 红色飘带"},{"CR400BF","复兴号 · 金色腰线"},{"CRH380A","和谐号 · 流线型长车头"},{"CR300AF","复兴号 · 250 公里级"},{"CR200J","复兴号 · 动力集中型"},{"CRH5A","和谐号 · 适应高寒地区"},{"CR450","更高速度等级的动车组样车"}};
    private static int res(Context c,String kind,String key){return c.getResources().getIdentifier(key,kind,c.getPackageName());}
    private static int id(Context c,String key){return res(c,"id","p13_"+key);}
    private static ComponentName component(Context c,int i){return new ComponentName(c,types[i]);}
    private static SharedPreferences prefs(Context c){return c.getSharedPreferences("panels13",Context.MODE_PRIVATE);}
    static boolean pin(Context c,int i){
        if(i<0||i>=types.length)return false;
        try{AppWidgetManager m=AppWidgetManager.getInstance(c);
            return m.isRequestPinAppWidgetSupported()&&m.requestPinAppWidget(component(c,i),null,null);
        }catch(Exception e){return false;}
    }
    static void update(Context c,String raw){
        if(raw==null||raw.length()>60000)return;
        try{
            JSONObject o=new JSONObject(raw);
            for(java.util.Iterator<String> it=o.keys();it.hasNext();){
                String key=it.next();
                if(!key.equals("trips")&&!key.equals("route")&&!key.equals("map"))return;
            }
            if(raw.equals(prefs(c).getString("raw","")))return;
            prefs(c).edit().putString("raw",raw).apply();
            for(int i=0;i<5;i++)render(c,i);
        }catch(Exception ignored){}
    }
    private static Bitmap draw(JSONArray lines)throws JSONException{
        Bitmap bmp=Bitmap.createBitmap(480,280,Bitmap.Config.ARGB_8888);Canvas a=new Canvas(bmp);
        Paint p=new Paint(Paint.ANTI_ALIAS_FLAG);p.setStrokeWidth(1);p.setColor(0xff244863);
        for(int x=0;x<480;x+=40)a.drawLine(x,0,x,280,p);
        for(int y=0;y<280;y+=40)a.drawLine(0,y,480,y,p);
        p.setStrokeWidth(4);p.setStrokeCap(Paint.Cap.ROUND);
        for(int k=0;k<lines.length();k++){
            JSONArray line=lines.getJSONArray(k);
            for(int j=0;j+1<line.length();j+=2){
                float x=line.getInt(j),y=line.getInt(j+1);
                p.setColor(0xff49e6ed);
                if(j>0)a.drawLine(line.getInt(j-2),line.getInt(j-1),x,y,p);
                if(j==0||j+2==line.length()){p.setColor(0xffffca73);a.drawCircle(x,y,6,p);}
            }
        }
        return bmp;
    }
    private static long day(long millis){return (millis+28800000L)/86400000L;}
    private static void render(Context c,int i)throws Exception{
        AppWidgetManager m=AppWidgetManager.getInstance(c);
        int[] ids=m.getAppWidgetIds(component(c,i));if(ids.length==0)return;
        JSONObject o=new JSONObject(prefs(c).getString("raw","{}"));
        long now=System.currentTimeMillis(),deadline=0;
        String title=names[i],line="打开铁程",note="在「桌面组件」中启用内容";
        String tripId=null;
        RemoteViews v=new RemoteViews(c.getPackageName(),res(c,"layout","panel13"));
        if(i<2&&o.has("trips")){
            JSONArray list=o.getJSONArray("trips");int n=0;
            line=i==0?"暂无发车计划":"今天暂无行程";note="点击查看乘车卡";
            for(int a=0;a<list.length();a++){
                JSONObject t=list.getJSONObject(a);long dep=t.getLong("dep");
                if(i==0&&dep>now){
                    deadline=dep;line=t.optString("train");note=t.getString("route")+"\n"+t.getString("when");tripId=t.getString("id");break;
                }
                if(i==1&&day(dep)==day(now)){
                    if(n==0){line=t.getString("when")+"  "+t.getString("train");note=t.getString("route");}
                    if(n==1)note+="\n"+t.getString("when")+" "+t.getString("train")+" "+t.getString("route");
                    n++;
                }
            }
            if(i==1&&n>0)title+=" · "+n+" 段";
        }
        if(i==2&&o.has("map")){
            JSONArray a=o.getJSONArray("map");line=a.length()+" 段已乘轨迹";note="已关联线路 · 仅示意";
            if(a.length()>0){v.setImageViewBitmap(id(c,"map"),draw(a));v.setViewVisibility(id(c,"map"),View.VISIBLE);}
        }
        if(i==3){String[] pick=models[(int)(day(now)%models.length)];line=pick[0];note=pick[1];}
        if(i==4&&o.has("route")){line=o.optString("route");note="点击选择出发日";}
        v.setTextViewText(id(c,"name"),"铁程 · "+title);
        v.setTextViewText(id(c,"main"),line);v.setTextViewText(id(c,"caption"),note);
        int timer=id(c,"clock");
        v.setViewVisibility(timer,deadline>0?View.VISIBLE:View.GONE);
        v.setChronometerCountDown(timer,true);v.setChronometer(timer,SystemClock.elapsedRealtime()+Math.max(0,deadline-now),null,deadline>0);
        Intent intent=new Intent(c,Main.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP|Intent.FLAG_ACTIVITY_CLEAR_TOP).setAction(OPEN).putExtra("panel",i);
        if(tripId!=null)intent.setAction(DepartureReminder.OPEN).setData(android.net.Uri.parse("tiecheng://card/"+tripId));
        int flags=PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE;
        v.setOnClickPendingIntent(id(c,"box"),PendingIntent.getActivity(c,5013+i,intent,flags));m.updateAppWidget(ids,v);
        if(i==0||i==1||i==3){
            PendingIntent tick=PendingIntent.getBroadcast(c,5113+i,new Intent(c,types[i]).setAction("cn.tiecheng.atlas.TICK13"),flags);
            AlarmManager alarm=c.getSystemService(AlarmManager.class);alarm.cancel(tick);
            long at=i==0?deadline:(day(now)+1)*86400000L-28800000L;
            if(at>now)alarm.set(AlarmManager.RTC,at,tick);
        }
    }
    @Override public void onReceive(Context c,Intent intent){
        for(int i=0;i<types.length;i++)if(getClass()==types[i])try{render(c,i);}catch(Exception ignored){}
    }
}
