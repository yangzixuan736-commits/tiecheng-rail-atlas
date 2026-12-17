package cn.tiecheng.atlas;

import android.app.Activity;
import android.content.ClipData;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.media.ExifInterface;
import android.net.Uri;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.WebView;
import android.widget.Toast;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicBoolean;
import org.json.JSONObject;
import org.json.JSONArray;

final class TravelTools {
    private static final int IMAGE=761, CITY=762, CAMERA=763;
    private static final int CAMERA_GRANT=Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION;
    private static final String CAMERA_STATE="pendingCameraName";
    private String cameraName;
    private final Activity app;
    private final WebView web;
    private final AtomicBoolean vision = new AtomicBoolean();
    private final RailData10 railData = new RailData10();
    private final ScheduleUpdate10 schedule = new ScheduleUpdate10();
    private static final String CITY_STATE="pendingCityFile",CITY_NAME="city-[a-f0-9-]{36}\\.tmp";
    private String cityFile, photoToken;
    private boolean pickerOpen;
    private volatile Preview preview;
    private static final class Preview {
        final String token,text;
        Preview(String token,String text){this.token=token;this.text=text;}
    }
    private volatile boolean closed;
    private volatile HttpURLConnection pending;
    TravelTools(Activity app,WebView web,Bundle state){
        this.app=app;this.web=web;
        String saved=state==null?null:state.getString(CITY_STATE);
        if(saved!=null&&saved.matches(CITY_NAME)){cityFile=saved;pickerOpen=true;}
        String shot=state==null?null:state.getString(CAMERA_STATE);
        if(CardImages.isCameraName(shot))cameraName=shot;
    }
    void saveState(Bundle state){
        if(pickerOpen)state.putString(CITY_STATE,cityFile);
        if(cameraName!=null)state.putString(CAMERA_STATE,cameraName);
    }
    static void clearExpired(Context c){
        ScheduleUpdate10.clearExpired(c.getCacheDir());
        File[] files=c.getCacheDir().listFiles((dir,f)->f.matches(CITY_NAME));
        long cutoff=System.currentTimeMillis()-2L*86400000L;
        if(files!=null)for(File f:files)if(f.lastModified()<cutoff)f.delete();
    }
    void refreshTrain(String id,String code,String day){
        if(!closed)new Thread(()->send(id,TrainQuery08.query(code,day)),"tc-times").start();
    }
    void number13(String id,String code,String day){
        if(!closed&&id!=null&&id.matches("op[0-9]{1,12}"))
            new Thread(()->send(id,Number13.query(code,day)),"tc-number").start();
    }
    void railData10(String id,String day,String from,String to){
        if(!closed&&id!=null&&id.matches("op[0-9]{1,12}"))
            railData.request(day,from,to,value->send(id,value));
    }
    private ScheduleUpdate10.Transport wifi11(boolean auto){
        // Pin all requests (including asset redirects) to the verified Wi-Fi
        // network. A cellular handoff must fail instead of consuming mobile data.
        return new ScheduleUpdate10.Transport(){
            private final ConnectivityManager manager=app.getSystemService(ConnectivityManager.class);
            private Network selected;
            private long nextCheck;
            @Override public void check() throws IOException{
                long now=android.os.SystemClock.elapsedRealtime();
                if(now<nextCheck)return;
                Network n=manager==null?null:manager.getActiveNetwork();
                NetworkCapabilities caps=n==null?null:manager.getNetworkCapabilities(n);
                if(caps==null||!caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)
                    ||caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR)
                    ||caps.hasTransport(NetworkCapabilities.TRANSPORT_VPN)
                    ||!caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)
                    ||(auto&&!caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_METERED))
                    ||(selected!=null&&!selected.equals(n)))throw new ScheduleUpdate10.WifiUnavailable();
                selected=n;nextCheck=now+750;
            }
            @Override public HttpURLConnection connect(URL url)throws IOException{
                nextCheck=0;check();
                return (HttpURLConnection)selected.openConnection(url);
            }
        };
    }
    void schedule11(String id,String digest,boolean wifi,boolean auto,boolean reuse){
        if(closed||id==null||!id.matches("op[0-9]{1,12}"))return;
        if(digest==null||!digest.matches("(?:sha256:[a-f0-9]{64})?")){send(id,"");return;}
        schedule.run(app.getCacheDir(),digest,wifi||auto?wifi11(auto):null,reuse,value->send(id,value));
    }
    void clearSchedule11(String id){
        if(!closed&&id!=null&&id.matches("op[0-9]{1,12}"))send(id,ScheduleUpdate10.clearCache(app.getCacheDir())?"ok":"");
    }
    void updateSchedule10(String id){
        // An old caller without a release digest may only inspect metadata.
        // Installation requires the separate, approved syncSchedule11 call.
        schedule11(id,"",true,false,false);
    }
    void close(){
        closed=true;
        railData.close();
        schedule.close();
        HttpURLConnection c=pending;
        if(c!=null)new Thread(c::disconnect,"tc-image-close").start();
        if(cameraName!=null&&!app.isChangingConfigurations())releaseCamera(true);
        cityFile=null;photoToken=null;preview=null;
    }
    private void send(String id,String value){
        if(id==null||closed)return;
        // Quote large responses on their worker, leaving only WebView dispatch on the UI thread.
        String callback="window.toolResult08("+JSONObject.quote(id)+","+JSONObject.quote(value)+")";
        app.runOnUiThread(()->{
            if(!closed)web.evaluateJavascript(callback,null);
        });
    }
    private void toast(String s){
        app.runOnUiThread(()->{if(!closed)Toast.makeText(app,s,Toast.LENGTH_LONG).show();});
    }
    void choose(String id){
        if(closed||id==null||cameraName!=null||photoToken!=null||preview!=null){send(id,"");return;}
        photoToken=id;
        Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE);
        i.putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"image/jpeg","image/png","image/webp"});
        try{app.startActivityForResult(i,IMAGE);}
        catch(RuntimeException ex){photoToken=null;send(id,"");toast("无法打开图片选择器");}
    }
    void takePhoto(String id){
        if(closed||id==null||cameraName!=null||photoToken!=null||preview!=null){send(id,"");return;}
        photoToken=id;
        try{
            cameraName=CardImages.reserveCamera(app).getName();
            Uri output=CardImages.cameraUri(cameraName);
            Intent i=new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
            i.putExtra(MediaStore.EXTRA_OUTPUT,output);
            i.setClipData(ClipData.newRawUri("列车照片",output));
            i.addFlags(CAMERA_GRANT);
            app.startActivityForResult(i,CAMERA);
        }catch(IOException|RuntimeException ex){
            releaseCamera(true);photoToken=null;send(id,"");toast("未能打开相机，请从相册选择照片");
        }
    }
    private void releaseCamera(boolean discard){
        String name=cameraName;
        cameraName=null;
        if(name==null)return;
        try{app.revokeUriPermission(CardImages.cameraUri(name),CAMERA_GRANT);}
        catch(RuntimeException ignored){}
        if(discard)CardImages.discardCamera(app,name);
    }
    private void cameraResult(int status){
        // Only read the file we created. A successful camera often returns no Intent.
        String name=cameraName,token=photoToken;
        if(name==null)return;
        if(status!=Activity.RESULT_OK||token==null||closed){
            releaseCamera(true);photoToken=null;send(token,"");
            if(status==Activity.RESULT_OK&&!closed)toast("应用已重新打开，请重新拍照");
            return;
        }
        releaseCamera(false);
        new Thread(()->{
            try(InputStream in=new FileInputStream(CardImages.cameraFile(app,name))){
                String value=preparePreview(in);
                app.runOnUiThread(()->deliverPreview(new Preview(token,value)));
            }catch(IOException|RuntimeException|OutOfMemoryError e){
                app.runOnUiThread(()->{
                    if(!closed&&token.equals(photoToken)){
                        photoToken=null;send(token,"");toast("未能读取照片，请从相册选择较小的图片");
                    }
                });
            }finally{CardImages.discardCamera(app,name);}
        },"tc-camera-preview").start();
    }
    void city(String html){
        if(closed||html==null||html.length()>2000000||!html.startsWith("<!doctype html>"))return;
        if(cityFile!=null){toast("请先完成当前离线包的保存");return;}
        // Cache only this generated document while Android's picker owns the screen.
        // If the process is reclaimed, the state bundle holds just a file name.
        cityFile="city-"+UUID.randomUUID()+".tmp";
        File temp=new File(app.getCacheDir(),cityFile);
        new Thread(()->{
            try(OutputStream out=new FileOutputStream(temp)){
                out.write(html.getBytes(StandardCharsets.UTF_8));
            }catch(IOException|RuntimeException e){
                temp.delete();app.runOnUiThread(()->cityFile=null);toast("未能生成离线包");return;
            }
            app.runOnUiThread(()->{
                if(closed||app.isFinishing()||app.isDestroyed()){temp.delete();return;}
                Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("text/html").addCategory(Intent.CATEGORY_OPENABLE);
                i.putExtra(Intent.EXTRA_TITLE,html.contains("<title>铁程 · 离线旅行包")?"铁程-离线旅行包.html":"铁程-离线城市交通.html");
                try{app.startActivityForResult(i,CITY);pickerOpen=true;}
                catch(RuntimeException e){cityFile=null;temp.delete();toast("无法选择保存位置");}
            });
        },"tc-city-prepare").start();
    }
    void result(int req,int status,Intent data){
        if(req==CAMERA){cameraResult(status);return;}
        if(req==IMAGE&&cameraName!=null)return;
        if(req!=IMAGE&&req!=CITY)return;
        String token=photoToken;
        File temp=req==CITY&&cityFile!=null?new File(app.getCacheDir(),cityFile):null;
        if(req==CITY){cityFile=null;pickerOpen=false;}
        Uri uri=data!=null&&status==Activity.RESULT_OK?data.getData():null;
        if(uri==null||!"content".equals(uri.getScheme())||"cn.tiecheng.atlas.cards".equals(uri.getAuthority())){
            if(req==IMAGE){photoToken=null;send(token,"");}
            if(temp!=null)temp.delete();
            if(status==Activity.RESULT_OK)toast("无法使用所选文件，请换一个位置");
            return;
        }
        if(req==IMAGE&&token==null){toast("应用已重新打开，请重新选择图片");return;}
        new Thread(()->{
            if(req==CITY){
                if(temp==null||!temp.isFile()||temp.length()==0){toast("离线包已失效，请重新导出");return;}
                try(InputStream in=new FileInputStream(temp);
                    OutputStream out=app.getContentResolver().openOutputStream(uri,"wt")){
                    if(out==null)throw new IOException("missing output");
                    byte[] buf=new byte[16384];int n;
                    while((n=in.read(buf))!=-1)out.write(buf,0,n);
                    out.flush();
                }catch(IOException|RuntimeException e){toast("保存失败，请检查存储空间");return;}
                finally{temp.delete();}
                toast("离线包已保存，浏览器可离线打开");
            }else{
                String value;
                try(InputStream in=app.getContentResolver().openInputStream(uri)){
                    value=preparePreview(in);
                }catch(IOException|RuntimeException|OutOfMemoryError e){
                    app.runOnUiThread(()->{photoToken=null;send(token,"");});
                    toast("无法读取，请尝试较小的 JPEG、PNG 或 WebP 图片");return;
                }
                app.runOnUiThread(()->deliverPreview(new Preview(token,value)));
            }
        },"tc-document").start();
    }
    String imageChunk(String id,int offset){
        Preview active=preview;
        if(closed||active==null||!active.token.equals(id)||offset<0||offset>=active.text.length())return "";
        return active.text.substring(offset,Math.min(offset+32768,active.text.length()));
    }
    private void deliverPreview(Preview p){
        if(closed||!p.token.equals(photoToken))return;
        photoToken=null;
        preview=p;
        // Keep the existing promise protocol but never inject a multi-MiB URL.
        web.evaluateJavascript("(function(){const id="+JSONObject.quote(p.token)+",n="+p.text.length()+
            ";let data='';while(data.length<n){const s=RailAndroid.readImageChunk(id,data.length);"+
            "if(!s)return false;data+=s;}window.toolResult08(id,data);return true;})()",ok->{
                if(preview==p)preview=null;
                if(!"true".equals(ok))send(p.token,"");
            });
    }
    private static byte[] readBytes(InputStream in,int limit) throws IOException{
        if(in==null)throw new IOException("no image");
        ByteArrayOutputStream out=new ByteArrayOutputStream();
        byte[] b=new byte[16384];int n;
        while((n=in.read(b))!=-1){
            if(out.size()+n>limit)throw new IOException("too large");
            out.write(b,0,n);
        }
        return out.toByteArray();
    }
    private static BitmapFactory.Options bounds(byte[] bytes)throws IOException{
        BitmapFactory.Options o=new BitmapFactory.Options();o.inJustDecodeBounds=true;
        BitmapFactory.decodeByteArray(bytes,0,bytes.length,o);
        if(o.outHeight<1||o.outWidth<1||(long)o.outWidth*o.outHeight>36000000L||
            !("image/jpeg".equals(o.outMimeType)||"image/png".equals(o.outMimeType)||"image/webp".equals(o.outMimeType)))
            throw new IOException("format");
        return o;
    }
    // Licensed station thumbnails are kept byte for byte. Only local files
    // selected for vision are sampled, oriented and stripped of metadata.
    static String image(InputStream in,int limit) throws IOException{
        byte[] bytes=readBytes(in,limit);
        return "data:"+bounds(bytes).outMimeType+";base64,"+Base64.encodeToString(bytes,Base64.NO_WRAP);
    }
    static String preparePreview(InputStream in)throws IOException{
        byte[] bytes=readBytes(in,8*1024*1024);
        BitmapFactory.Options o=bounds(bytes);
        int tag=ExifInterface.ORIENTATION_NORMAL;
        try{
            tag=new ExifInterface(new ByteArrayInputStream(bytes)).getAttributeInt(
                ExifInterface.TAG_ORIENTATION,ExifInterface.ORIENTATION_NORMAL);
        }catch(IOException ignored){/* No usable EXIF in this file. */}
        o.inJustDecodeBounds=false;o.inSampleSize=1;
        int edge=Math.max(o.outWidth,o.outHeight);
        while(edge>o.inSampleSize*2560)o.inSampleSize*=2;
        Bitmap src=BitmapFactory.decodeByteArray(bytes,0,bytes.length,o);
        if(src==null)throw new IOException("bad image");
        Bitmap dest=null;
        try{
            int w=src.getWidth(),h=src.getHeight();
            float scale=Math.min(1f,1600f/Math.max(w,h));
            boolean swap=tag>=5&&tag<=8;
            int width=Math.max(1,Math.round((swap?h:w)*scale)),height=Math.max(1,Math.round((swap?w:h)*scale));
            dest=Bitmap.createBitmap(width,height,Bitmap.Config.ARGB_8888);
            Canvas canvas=new Canvas(dest);canvas.drawColor(Color.WHITE);
            Matrix m=new Matrix();
            m.setTranslate(-w/2f,-h/2f);
            switch(tag){
                case ExifInterface.ORIENTATION_FLIP_HORIZONTAL:m.postScale(-1,1);break;
                case ExifInterface.ORIENTATION_ROTATE_180:m.postRotate(180);break;
                case ExifInterface.ORIENTATION_FLIP_VERTICAL:m.postScale(1,-1);break;
                case ExifInterface.ORIENTATION_TRANSPOSE:m.postRotate(90);m.postScale(-1,1);break;
                case ExifInterface.ORIENTATION_ROTATE_90:m.postRotate(90);break;
                case ExifInterface.ORIENTATION_TRANSVERSE:m.postRotate(90);m.postScale(1,-1);break;
                case ExifInterface.ORIENTATION_ROTATE_270:m.postRotate(270);break;
                default:break;
            }
            m.postScale(scale,scale);m.postTranslate(width/2f,height/2f);
            canvas.drawBitmap(src,m,new Paint(Paint.FILTER_BITMAP_FLAG));
            ByteArrayOutputStream jpg=new ByteArrayOutputStream();
            for(int quality:new int[]{92,80,68}){
                jpg.reset();
                if(dest.compress(Bitmap.CompressFormat.JPEG,quality,jpg)&&jpg.size()<=1800000)
                    return "data:image/jpeg;base64,"+Base64.encodeToString(jpg.toByteArray(),Base64.NO_WRAP);
            }
            throw new IOException("preview too large");
        }finally{
            src.recycle();
            if(dest!=null)dest.recycle();
        }
    }
    void download(String id,String url){
        if(closed)return;
        if(url==null||url.length()>1300){send(id,"");return;}
        new Thread(()->{
            HttpURLConnection c=null;
            try{
                URL target=new URL(url);
                boolean meteo="api.open-meteo.com".equals(target.getHost())&&"/v1/forecast".equals(target.getPath());
                boolean picture=("thumb.wikimedia.org".equals(target.getHost())||"upload.wikimedia.org".equals(target.getHost()))&&
                    target.getPath().startsWith("/wikipedia/commons/thumb/");
                if(!"https".equals(target.getProtocol())||target.getUserInfo()!=null||target.getPort()!=-1||
                    (!picture&&!meteo&&!"https://www.crecg.com/web/xwzx61/gsyw87/index.html".equals(url)))throw new IOException("invalid endpoint");
                c=(HttpURLConnection)target.openConnection();
                c.setInstanceFollowRedirects(false);c.setUseCaches(false);
                c.setRequestProperty("User-Agent","TiechengRailAtlas/0.9 (https://github.com/yangzixuan736-commits/tiecheng-rail-atlas)");
                c.setConnectTimeout(10000);c.setReadTimeout(18000);
                if(c.getResponseCode()!=200)throw new IOException("http");
                try(InputStream in=c.getInputStream()){
                    send(id,picture?image(in,1024*1024):Main.readReply(new InputStreamReader(in,"UTF-8")));
                }
            }catch(Exception ex){send(id,"");}
            finally{if(c!=null)c.disconnect();}
        },"tc-optional-data").start();
    }
    void identify(String id,String key,String prompt,String jpeg){
        if(closed||key==null||key.trim().isEmpty()||prompt==null||prompt.length()>2000||
           jpeg==null||!jpeg.startsWith("data:image/jpeg;base64,")||jpeg.length()>2600000||
           !vision.compareAndSet(false,true)){send(id,"");return;}
        new Thread(()->{
            HttpURLConnection c=null;
            try{
                c=(HttpURLConnection)new URL("https://api.moonshot.cn/v1/chat/completions").openConnection();
                pending=c;
                if(closed)throw new IOException("closed");
                c.setInstanceFollowRedirects(false);c.setUseCaches(false);c.setRequestMethod("POST");
                c.setDoOutput(true);c.setConnectTimeout(11000);c.setReadTimeout(75000);
                c.setRequestProperty("Authorization","Bearer "+key);c.setRequestProperty("Content-Type","application/json");
                JSONArray parts=new JSONArray().put(new JSONObject().put("type","text").put("text",prompt))
                    .put(new JSONObject().put("type","image_url").put("image_url",new JSONObject().put("url",jpeg)));
                JSONObject body=new JSONObject().put("model","kimi-k2.5").put("max_tokens",1152)
                    .put("thinking",new JSONObject().put("type","disabled"))
                    .put("messages",new JSONArray().put(new JSONObject().put("role","user").put("content",parts)));
                try(OutputStream out=c.getOutputStream()){out.write(body.toString().getBytes("UTF-8"));}
                if(c.getResponseCode()!=200)throw new IOException("http");
                try(Reader in=new InputStreamReader(c.getInputStream(),"UTF-8")){
                    String text=new JSONObject(Main.readReply(in)).getJSONArray("choices").getJSONObject(0)
                        .getJSONObject("message").getString("content");
                    send(id,text);
                }
            }catch(Exception ex){send(id,"");}
            finally{vision.set(false);pending=null;if(c!=null)c.disconnect();}
        },"tc-identify").start();
    }
}
