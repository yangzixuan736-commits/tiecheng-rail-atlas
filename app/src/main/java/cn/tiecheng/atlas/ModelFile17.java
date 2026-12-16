package cn.tiecheng.atlas;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import android.widget.Toast;
import java.io.OutputStream;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;

final class ModelFile17 {
    static final int CREATE=927;
    private byte[] pending;

    synchronized boolean create(Activity a,String name,String data){
        if(pending!=null||name==null||!name.matches("[A-Za-z0-9_-]{1,40}")||
           data==null||data.length()>8*1024*1024)return false;
        try {
            byte[] file=Base64.decode(data,Base64.NO_WRAP);
            ByteBuffer header=ByteBuffer.wrap(file).order(ByteOrder.LITTLE_ENDIAN);
            if(file.length<32||header.getInt()!=0x46546c67||header.getInt()!=2||header.getInt()!=file.length||
               header.getInt()>file.length-28||header.getInt()!=0x4e4f534a)return false;
            pending=file;
            a.runOnUiThread(()->{
                try {
                    a.startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType("model/gltf-binary")
                        .putExtra(Intent.EXTRA_TITLE,name+".glb"),CREATE);
                } catch(RuntimeException ex){
                    synchronized(this){pending=null;}
                    toast(a,"无法打开文件选择器");
                }
            });
            return true;
        }catch(RuntimeException ex){pending=null;return false;}
    }

    synchronized void result(Activity a,int code,Intent data){
        byte[] file=pending;pending=null;
        if(code!=Activity.RESULT_OK||data==null)return;
        Uri uri=data.getData();
        if(file==null||uri==null||!"content".equals(uri.getScheme())||uri.getAuthority()==null||
            uri.getAuthority().startsWith(a.getPackageName())){
            toast(a,"无法保存模型，请重新选择位置");return;
        }
        new Thread(()->{
            try {
                try(OutputStream out=a.getContentResolver().openOutputStream(uri,"wt")){
                    if(out==null)throw new java.io.IOException();
                    out.write(file);
                }
                toast(a,"头车模型已保存");
            } catch(Exception ex){toast(a,"写入未完成，请检查可用空间");}
        },"model-save").start();
    }
    private static void toast(Activity a,String note){
        a.runOnUiThread(()->{if(!a.isDestroyed())Toast.makeText(a,note,Toast.LENGTH_SHORT).show();});
    }
}
