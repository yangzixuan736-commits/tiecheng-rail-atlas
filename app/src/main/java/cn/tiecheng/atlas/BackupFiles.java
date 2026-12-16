package cn.tiecheng.atlas;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebView;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.UUID;

/** Local, user-selected documents. Imported text stays in memory until preview. */
final class BackupFiles {
    private static final int CREATE = 631, OPEN = 632;
    static final int LIMIT = 4 * 1024 * 1024;
    private final Activity activity;
    private String exportName;
    private boolean exportPickerOpen;
    private boolean importing;
    private boolean previewing;
    private volatile String importText;
    private boolean pageReady;
    private WebView web;

    BackupFiles(Activity activity, Bundle state) {
        this.activity = activity;
        String saved = state == null ? null : state.getString("pendingBackupName");
        if (saved != null && saved.matches("backup-[a-f0-9-]{36}\\.tmp")) {
            exportName = saved;
            exportPickerOpen = true;
        }
    }
    void saveState(Bundle state) {
        // A preparation thread cannot resume on a recreated activity.
        if (exportPickerOpen) state.putString("pendingBackupName", exportName);
    }
    void pageReady(WebView web) { this.web=web; pageReady=true; showPreview(); }
    void close() {
        pageReady=false;
        web=null;
        importText=null;
    }
    private void message(String text) {
        activity.runOnUiThread(()->{if(!activity.isDestroyed()) Toast.makeText(activity,text,Toast.LENGTH_LONG).show();});
    }
    static void clearExpired(Context context) {
        File[] old=context.getCacheDir().listFiles((base,n)->n.matches("backup-[a-f0-9-]{36}\\.tmp"));
        long cutoff=System.currentTimeMillis()-2L*86400000L;
        if(old!=null) for(File file:old) if(file.lastModified()<cutoff) file.delete();
    }

    void exportFile(String json) {
        if (json == null || json.length() > LIMIT || exportName != null) {message("无法导出，请检查备份大小或先完成当前导出");return;}
        final byte[] data = json.getBytes(StandardCharsets.UTF_8);
        if (data.length > LIMIT) {message("备份超过 4 MiB 文件上限");return;}
        final String name="backup-"+UUID.randomUUID()+".tmp";
        exportName=name;
        new Thread(()->{
            File dir=activity.getCacheDir();
            clearExpired(activity);
            File temp=new File(dir,name);
            try(FileOutputStream out=new FileOutputStream(temp)) {out.write(data);}
            catch(IOException e){activity.runOnUiThread(()->exportName=null);temp.delete();message("暂时无法生成备份文件");return;}
            activity.runOnUiThread(()->{
                if(activity.isDestroyed() || activity.isFinishing()){temp.delete();return;}
                Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json").putExtra(Intent.EXTRA_TITLE,"铁程备份-"+LocalDate.now(ZoneId.of("Asia/Shanghai"))+".json");
                try {activity.startActivityForResult(i,CREATE);exportPickerOpen=true;}
                catch(RuntimeException e){exportName=null;temp.delete();message("没有可用的系统文件选择器");}
            });
        },"rail-backup-prepare").start();
    }

    void pickFile() {
        if (importing) {message("请等待当前文件读取完成");return;}
        Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
        try{activity.startActivityForResult(i,OPEN);importing=true;}catch(RuntimeException e){message("没有可用的系统文件选择器");}
    }
    static String readText(InputStream in) throws IOException {
        if(in==null)throw new IOException("missing stream");
        ByteArrayOutputStream bytes=new ByteArrayOutputStream();
        byte[] block=new byte[16384];int n;
        while((n=in.read(block))!=-1){
            if(bytes.size()+n>LIMIT)throw new IOException("file exceeds limit");
            bytes.write(block,0,n);
        }
        return StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(bytes.toByteArray())).toString();
    }
    boolean result(int request, int code, Intent data) {
        if(request!=OPEN && request!=CREATE)return false;
        Uri uri=data==null?null:data.getData();
        File temp=exportName==null?null:new File(activity.getCacheDir(),exportName);
        if(request==CREATE){exportName=null;exportPickerOpen=false;}
        if(code!=Activity.RESULT_OK || uri==null || !"content".equals(uri.getScheme())) {
            if(request==CREATE && temp!=null)temp.delete();
            if(request==OPEN)importing=false;
            return true;
        }
        if(request==OPEN) importing=true;
        new Thread(()->{
            if(request==CREATE) {
                if(temp==null || !temp.isFile()){message("待写入的备份已失效，请重新导出");return;}
                try(InputStream in=new FileInputStream(temp);OutputStream out=activity.getContentResolver().openOutputStream(uri,"wt")){
                    if(out==null)throw new IOException("missing stream");
                    byte[] chunk=new byte[16384];int n;
                    while((n=in.read(chunk))!=-1)out.write(chunk,0,n);
                    out.flush();
                }catch(IOException | RuntimeException e){message("文件写入失败，请重新导出");return;}
                finally{temp.delete();}
                message("备份文件已保存");
            }else{
                final String text;
                try(InputStream in=activity.getContentResolver().openInputStream(uri)){
                    text=readText(in);
                }catch(IOException | RuntimeException e){
                    activity.runOnUiThread(()->importing=false);
                    message("无法读取文件，请选择 4 MiB 以内的 UTF-8 JSON 备份");
                    return;
                }
                activity.runOnUiThread(()->{if(!activity.isDestroyed()){importText=text;showPreview();}});
            }
        },"rail-backup-transfer").start();
        return true;
    }
    String chunk(int offset) {
        String s=importText;
        if(s==null||offset<0||offset>=s.length())return "";
        int end=Math.min(offset+16384,s.length());
        if (end<s.length() && Character.isHighSurrogate(s.charAt(end-1))) end--;
        return s.substring(offset,end);
    }
    private void showPreview() {
        if(!pageReady || importText==null || previewing)return;
        previewing=true;
        // Only the length is embedded in code. Document text is read through the bridge.
        int length=importText.length();
        web.evaluateJavascript("(function(){var s='';while(s.length<"+length+"){var p=RailAndroid.readBackupChunk(s.length);if(!p)return;s+=p;}window.receiveBackupFile(s);return true;})()",result->{
            importText=null;
            previewing=false;
            importing=false;
            if(!"true".equals(result)) message("备份预览未完成，请重新选择文件");
        });
    }
}

