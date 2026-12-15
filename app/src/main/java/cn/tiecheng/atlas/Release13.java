package cn.tiecheng.atlas;
import android.app.Activity;
import android.content.*;
import android.content.pm.*;
import android.webkit.WebView;
import org.json.*;
import java.io.*;
import java.security.MessageDigest;
import java.net.*;
import java.util.concurrent.atomic.AtomicBoolean;

/** User-initiated version read and verification. Never installs or opens a package. */
final class Release13 {
    static final int FILE=713;
    private static final String API="https://api.github.com/repos/yangzixuan736-commits/tiecheng-rail-atlas/releases/latest";
    private final Activity a;
    private final WebView web;
    private final AtomicBoolean busy=new AtomicBoolean();
    Release13(Activity host,WebView view){a=host;web=view;}
    private void reply(JSONObject value){
        a.runOnUiThread(()->{if(!a.isDestroyed())web.evaluateJavascript("window.releaseResult13&&window.releaseResult13("+JSONObject.quote(value.toString())+")",null);});
    }
    void fetch(){
        if(!busy.compareAndSet(false,true))return;
        new Thread(()->{
            HttpURLConnection c=null;
            try{
                c=(HttpURLConnection)new URL(API).openConnection();
                c.setConnectTimeout(10000);c.setReadTimeout(15000);c.setInstanceFollowRedirects(false);
                c.setRequestProperty("Accept","application/vnd.github+json");
                c.setRequestProperty("User-Agent","Tiecheng-Android");
                if(c.getResponseCode()!=200)throw new IOException();
                try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
                    byte[] buf=new byte[8192];int n;
                    while((n=in.read(buf))!=-1){if(out.size()+n>524288)throw new IOException();out.write(buf,0,n);}
                    reply(new JSONObject(out.toString("UTF-8")));
                }
            }catch(Exception e){reply(new JSONObject());}
            finally{if(c!=null)c.disconnect();busy.set(false);}
        },"rail-version").start();
    }
    void select(){
        if(busy.get())return;
        try{a.startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),FILE);}
        catch(RuntimeException ex){reply(new JSONObject());}
    }
    void read(int code,Intent intent){
        if(code!=Activity.RESULT_OK||intent==null||intent.getData()==null||!"content".equals(intent.getData().getScheme())||!busy.compareAndSet(false,true)){reply(new JSONObject());return;}
        new Thread(()->{
            File apk=null;
            try{
                apk=File.createTempFile("tc-release-", ".apk",a.getCacheDir());
                MessageDigest digest=MessageDigest.getInstance("SHA-256");
                try(InputStream in=a.getContentResolver().openInputStream(intent.getData());FileOutputStream out=new FileOutputStream(apk)){
                    byte[] buf=new byte[65536];int n,total=0;
                    while((n=in.read(buf))!=-1){
                        total+=n;if(total>256*1024*1024)throw new IOException();
                        digest.update(buf,0,n);out.write(buf,0,n);
                    }
                }
                PackageManager pm=a.getPackageManager();
                PackageInfo next=pm.getPackageArchiveInfo(apk.getAbsolutePath(),PackageManager.GET_SIGNATURES);
                PackageInfo current=pm.getPackageInfo(a.getPackageName(),PackageManager.GET_SIGNATURES);
                boolean same=next!=null&&current.packageName.equals(next.packageName)&&current.signatures!=null&&current.signatures.length>0&&java.util.Arrays.equals(next.signatures,current.signatures);
                StringBuilder hash=new StringBuilder();for(byte b:digest.digest())hash.append(String.format(java.util.Locale.ROOT,"%02x",b&255));
                reply(new JSONObject().put("hash",hash.toString()).put("signed",same).put("newer",same&&next.versionCode>current.versionCode));
            }catch(Exception e){reply(new JSONObject());}
            finally{if(apk!=null)apk.delete();busy.set(false);}
        },"rail-package-check").start();
    }
}
