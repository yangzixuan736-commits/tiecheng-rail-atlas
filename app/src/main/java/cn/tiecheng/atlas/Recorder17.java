package cn.tiecheng.atlas;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.provider.MediaStore;
import android.util.Base64;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;

/** Foreground system sound recorder. No microphone permission or audio uploads. */
final class Recorder17 {
    static final int REQUEST=917;
    private static final int LIMIT=1024*1024;
    private String pending;
    interface Callback {void send(String op,String data);}

    void open(Activity a,String id,Callback callback){
        if(id==null||!id.matches("op[0-9]{1,9}"))return;
        if(pending!=null){callback.send(id,null);return;}
        pending=id;
        try{
            Intent intent=new Intent(MediaStore.Audio.Media.RECORD_SOUND_ACTION);
            intent.putExtra(MediaStore.Audio.Media.EXTRA_MAX_BYTES,(long)LIMIT);
            a.startActivityForResult(intent,REQUEST);
        }catch(RuntimeException e){pending=null;callback.send(id,null);}
    }

    void finish(Activity a,int code,Intent data,Callback callback){
        final String id=pending;
        pending=null;
        if(id==null)return;
        Uri result=null;
        try{if(code==Activity.RESULT_OK&&data!=null)result=data.getData();}catch(RuntimeException ignored){}
        final Uri u=result;
        if(u==null||!"content".equals(u.getScheme())||u.getAuthority()==null||
           u.getAuthority().startsWith(a.getPackageName())){
            callback.send(id,null);return;
        }
        new Thread(()->{
            String clip=null;
            try{
                String mime=a.getContentResolver().getType(u);
                if(mime!=null&&mime.matches("audio/(mp4|m4a|x-m4a|mpeg|ogg|webm|wav|x-wav|aac|3gpp|amr)")){
                    try(InputStream input=a.getContentResolver().openInputStream(u);
                        ByteArrayOutputStream buf=new ByteArrayOutputStream()){
                        byte[] bytes=new byte[8192];
                        int n;
                        while(buf.size()<=LIMIT&&(n=input.read(bytes))>0)buf.write(bytes,0,n);
                        if(buf.size()>0&&buf.size()<=LIMIT)
                            clip="data:"+mime+";base64,"+Base64.encodeToString(buf.toByteArray(),Base64.NO_WRAP);
                    }
                }
            }catch(Exception ignored){}
            callback.send(id,clip);
        },"tc-diary-audio").start();
    }
}
