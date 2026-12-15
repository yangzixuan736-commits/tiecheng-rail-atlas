package cn.tiecheng.atlas;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.webkit.WebView;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;

/** User-selected, inert JSON; only short numeric status events enter evaluateJavascript. */
final class Resource12 {
    static final int FILE=767;
    private static final int LIMIT=32*1024*1024, PIECE=96*1024;
    private final Activity app;
    private final WebView web;
    private volatile boolean closed;
    private String waiting,owner;
    private int next;
    private ArrayList<String> pieces;
    Resource12(Activity app, WebView web){this.app=app;this.web=web;}

    // Called only on the UI thread. All other navigation is blocked by Main.
    private boolean local(){
        return !closed&&!app.isFinishing()&&!app.isDestroyed()
            &&"file:///android_asset/index.html".equals(web.getUrl());
    }
    void pick(String id){
        if(!local()||id==null||!id.matches("r[0-9]{1,15}"))return;
        if(waiting!=null){signal(id,-1);return;}
        reset();
        Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*")
            .putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"application/json","text/plain","application/octet-stream"})
            .putExtra(Intent.EXTRA_ALLOW_MULTIPLE,false);
        waiting=id;
        try{app.startActivityForResult(intent,FILE);}
        catch(RuntimeException e){waiting=null;signal(id,-1);}
    }
    void result(int code,Intent data){
        final String id=waiting;
        if(id==null)return;
        if(!local()){waiting=null;return;}
        if(code!=Activity.RESULT_OK){waiting=null;signal(id,0);return;}
        final Uri uri=data==null?null:data.getData();
        if(uri==null||!"content".equals(uri.getScheme())||uri.getAuthority()==null||
           uri.getAuthority().startsWith(app.getPackageName()+".")||
           (data.getClipData()!=null&&data.getClipData().getItemCount()>1)){
            waiting=null;signal(id,-1);return;
        }
        new Thread(()->{
            try(InputStream input=app.getContentResolver().openInputStream(uri)){
                if(input==null)throw new IOException();
                ArrayList<String> chunks=new ArrayList<>();
                byte[] buf=new byte[PIECE];
                int total=0,used=0,n;
                while(!closed&&(n=input.read(buf,used,PIECE-used))!=-1){
                    if(n==0||n>LIMIT-total)throw new IOException();
                    // The supplement generator emits an exact ASCII JSON stream.
                    // No binary files, invalid UTF-8 or split surrogate pairs.
                    for(int j=used;j<used+n;j++)if(buf[j]<32||buf[j]>126)throw new IOException();
                    total+=n;used+=n;
                    if(used==PIECE){chunks.add(new String(buf,0,used,StandardCharsets.US_ASCII));used=0;}
                }
                if(closed)return;
                if(used>0)chunks.add(new String(buf,0,used,StandardCharsets.US_ASCII));
                if(total<100||!chunks.get(0).startsWith("{\"version\":12,\"stations\":{"))throw new IOException();
                final int size=total;
                app.runOnUiThread(()->complete(id,size,chunks));
            }catch(IOException|RuntimeException e){app.runOnUiThread(()->complete(id,-1,null));}
        },"rail-offline-pack").start();
    }
    private void complete(String id,int length,ArrayList<String> parts){
        if(!id.equals(waiting))return;
        waiting=null;
        if(!local())return;
        if(parts!=null){
            synchronized(this){owner=id;pieces=parts;next=0;}
            web.postDelayed(()->expire(id),60000);
        }
        signal(id,length);
    }
    private void signal(String id,int length){
        if(local())web.evaluateJavascript("window.optionalFile12&&window.optionalFile12('"+id+"',"+length+")",null);
    }
    synchronized String take(String id,int index){
        if(closed||pieces==null||!owner.equals(id)||index!=next||index>=pieces.size())return null;
        String part=pieces.set(next++,null);
        if(next==pieces.size())reset();
        return part;
    }
    private synchronized void expire(String id){if(id.equals(owner))reset();}
    private synchronized void reset(){owner=null;pieces=null;next=0;}
    void close(){closed=true;waiting=null;reset();}
}

