package cn.tiecheng.atlas;

import android.app.Activity;
import android.content.ClipData;
import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import android.os.Handler;
import android.os.Looper;
import android.widget.Toast;
import java.io.File;
import java.io.FileNotFoundException;
import java.util.concurrent.atomic.AtomicBoolean;
import java.io.IOException;
import java.util.UUID;

public final class CardImages extends ContentProvider {
    private static final String AUTHORITY = "cn.tiecheng.atlas.cards";
    private static final long CAPTURE_AGE_MS = 30L * 60 * 1000;

    private static File folder(Context context) {
        return new File(context.getCacheDir(), "shared-boarding-cards");
    }

    // A camera gets a temporary grant for one existing JPEG in its own folder.
    // Never grant write access to a shared boarding card or create files on open.
    private static File cameraFolder(Context context) {
        return new File(context.getCacheDir(), "rail-camera");
    }
    static boolean isCameraName(String name) {
        return name != null && name.matches(CardMedia.UUID_NAME+"\\.jpg");
    }
    static Uri cameraUri(String name) {
        if (!isCameraName(name)) throw new IllegalArgumentException("invalid camera name");
        return new Uri.Builder().scheme("content").authority(AUTHORITY)
            .appendPath("capture").appendPath(name).build();
    }
    static File reserveCamera(Context app) throws IOException {
        File dir = cameraFolder(app);
        if (!dir.isDirectory() && !dir.mkdirs() && !dir.isDirectory()) throw new IOException("camera cache");
        File file = new File(dir, UUID.randomUUID()+".jpg");
        if (!file.createNewFile()) throw new IOException("capture exists");
        return file;
    }
    static File cameraFile(Context app, String name) throws FileNotFoundException {
        if (!isCameraName(name)) throw new FileNotFoundException();
        File file = new File(cameraFolder(app),name);
        if (!file.isFile() || file.lastModified() < System.currentTimeMillis()-CAPTURE_AGE_MS)
            throw new FileNotFoundException();
        return file;
    }
    static void discardCamera(Context app,String name) {
        if (isCameraName(name)) new File(cameraFolder(app),name).delete();
    }
    private static boolean capture(Uri uri) {
        String token=uri.getLastPathSegment();
        return isCameraName(token)&&cameraUri(token).equals(uri);
    }

    private static Uri shareUri(String token) {
        return new Uri.Builder().scheme("content").authority(AUTHORITY).appendPath(token).build();
    }
    private static boolean cardUri(Uri uri) {
        String token=uri.getLastPathSegment();
        return CardMedia.isName(token) && shareUri(token).equals(uri);
    }
    private static void discard(Context app, String token) {
        if(!CardMedia.isName(token))return;
        try { app.revokeUriPermission(shareUri(token),Intent.FLAG_GRANT_READ_URI_PERMISSION); }
        catch(RuntimeException ignored) {}
        new File(folder(app),token).delete();
    }
    private static void expireAfter(Context app, String token, long delay) {
        new Handler(Looper.getMainLooper()).postDelayed(
            () -> new Thread(()->discard(app,token),"rail-expire-card").start(),delay);
    }

    static void clearExpired(Context context) {
        File[] shots = cameraFolder(context).listFiles();
        long now=System.currentTimeMillis();
        if(shots!=null)for(File f:shots)
            if(isCameraName(f.getName())&&f.isFile()&&f.lastModified()<now-CAPTURE_AGE_MS)f.delete();
        File[] previous = folder(context).listFiles();
        if(previous!=null)for(File f:previous)
            if(CardMedia.isName(f.getName()) && !CardMedia.current(f,now))discard(context,f.getName());
    }

    // The document picker receives a filename only. Keep the image in memory
    // until the user selects a destination. Never put pixels in a saved Bundle.
    static final class Export {
        private static final int SAVE=928, SHARE=929;
        private final AtomicBoolean busy=new AtomicBoolean();
        private CardMedia pending;
        private String sharedToken;

        private static void message(Activity a,String text) {
            a.runOnUiThread(()->{
                if(!a.isDestroyed()&&!a.isFinishing())Toast.makeText(a,text,Toast.LENGTH_LONG).show();
            });
        }
        boolean start(Activity a,String url,boolean save) {
            if(!busy.compareAndSet(false,true)){
                message(a,"请先完成当前图片操作");
                return false;
            }
            Context app=a.getApplicationContext();
            new Thread(()->{
                final CardMedia media;
                try {
                    media=CardMedia.parse(url);
                    BitmapFactory.Options options=new BitmapFactory.Options();
                    options.inJustDecodeBounds=true;
                    BitmapFactory.decodeByteArray(media.bytes,0,media.bytes.length,options);
                    if(!media.mime.equals(options.outMimeType)||options.outWidth<=0||options.outHeight<=0)
                        throw new IllegalArgumentException("invalid image");
                }catch(RuntimeException|OutOfMemoryError invalid){
                    busy.set(false);
                    message(a,"图片不可用或过大，请重新生成");
                    return;
                }
                final String token;
                try {
                    clearExpired(app);
                    token=save?null:media.stage(folder(app)).getName();
                }catch(IOException|RuntimeException failure){
                    busy.set(false);
                    message(a,"无法准备图片，请检查本机可用空间");
                    return;
                }
                a.runOnUiThread(()->{
                    if(a.isDestroyed()||a.isFinishing()){
                        if(token!=null)expireAfter(app,token,0);
                        busy.set(false);
                        return;
                    }
                    try {
                        if(save){
                            pending=media;
                            Intent create=new Intent(Intent.ACTION_CREATE_DOCUMENT)
                                .addCategory(Intent.CATEGORY_OPENABLE).setType(media.mime)
                                .putExtra(Intent.EXTRA_LOCAL_ONLY,true)
                                .putExtra(Intent.EXTRA_TITLE,"铁程纪念卡"+media.suffix);
                            a.startActivityForResult(create,SAVE);
                        }else{
                            sharedToken=token;
                            expireAfter(app,token,CardMedia.LIFETIME);
                            Uri image=shareUri(token);
                            Intent send=new Intent(Intent.ACTION_SEND).setType(media.mime)
                                .putExtra(Intent.EXTRA_STREAM,image)
                                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                            send.setClipData(ClipData.newRawUri("铁程纪念卡",image));
                            a.startActivityForResult(Intent.createChooser(send,"分享铁程图片"),SHARE);
                        }
                    }catch(RuntimeException failure){
                        pending=null;
                        sharedToken=null;
                        if(token!=null)expireAfter(app,token,0);
                        busy.set(false);
                        message(a,save?"无法打开本地文件选择器":"无法打开系统分享面板");
                    }
                });
            },"rail-prepare-card").start();
            return true;
        }
        boolean result(Activity a,int request,int code,Intent data) {
            if(request==SHARE){
                // ACTION_SEND has no reliable completion result. A recipient may
                // report RESULT_CANCELED even while consuming the stream.
                if(sharedToken!=null)expireAfter(a.getApplicationContext(),sharedToken,60_000L);
                sharedToken=null;
                busy.set(false);
                return true;
            }
            if(request!=SAVE)return false;
            final CardMedia media=pending;
            pending=null;
            if(code!=Activity.RESULT_OK){
                busy.set(false);
                message(a,"已取消保存");
                return true;
            }
            final Uri uri=data==null?null:data.getData();
            if(media==null||uri==null||!"content".equals(uri.getScheme())||uri.getAuthority()==null||
                uri.getAuthority().contains("@")||uri.getAuthority().startsWith(a.getPackageName())){
                busy.set(false);
                message(a,"保存位置无效或预览已失效，请重新选择");
                return true;
            }
            new Thread(()->{
                try {
                    media.write(a.getContentResolver().openOutputStream(uri,"wt"));
                    message(a,"纪念卡已保存");
                }catch(IOException|RuntimeException failure){
                    message(a,"保存未完成，请检查可用空间及目标文件后重试");
                }finally{busy.set(false);}
            },"rail-save-card").start();
            return true;
        }
    }

    private File card(Uri uri) throws FileNotFoundException {
        if(!cardUri(uri))throw new FileNotFoundException();
        File file=new File(folder(getContext()),uri.getLastPathSegment());
        if(!CardMedia.current(file,System.currentTimeMillis()))throw new FileNotFoundException();
        return file;
    }

    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri uri) {
        if(capture(uri))return "image/jpeg";
        if(!cardUri(uri))return null;
        return uri.getLastPathSegment().endsWith(".gif")?"image/gif":"image/png";
    }
    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        if (capture(uri)) {
            int flags;
            if ("r".equals(mode)) flags=ParcelFileDescriptor.MODE_READ_ONLY;
            else if ("w".equals(mode)||"wt".equals(mode))
                flags=ParcelFileDescriptor.MODE_WRITE_ONLY|ParcelFileDescriptor.MODE_TRUNCATE;
            else if ("rw".equals(mode)) flags=ParcelFileDescriptor.MODE_READ_WRITE;
            else if ("rwt".equals(mode)) flags=ParcelFileDescriptor.MODE_READ_WRITE|ParcelFileDescriptor.MODE_TRUNCATE;
            else throw new FileNotFoundException();
            return ParcelFileDescriptor.open(cameraFile(getContext(),uri.getLastPathSegment()),flags);
        }
        if (!"r".equals(mode)) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(card(uri), ParcelFileDescriptor.MODE_READ_ONLY);
    }
    @Override public Cursor query(Uri uri, String[] projection, String selection, String[] args, String sort) {
        String[] columns = projection != null ? projection : new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor cursor = new MatrixCursor(columns);
        try {
            boolean camera=capture(uri);
            File f = camera?cameraFile(getContext(),uri.getLastPathSegment()):card(uri);
            MatrixCursor.RowBuilder row = cursor.newRow();
            for (String col : columns) {
                if (OpenableColumns.DISPLAY_NAME.equals(col)) row.add(camera?"列车照片.jpg":f.getName().endsWith(".gif")?"铁程纪念卡.gif":"铁程纪念卡.png");
                else if (OpenableColumns.SIZE.equals(col)) row.add(f.length());
                else row.add(null);
            }
        } catch (FileNotFoundException ignored) {}
        return cursor;
    }
    @Override public Uri insert(Uri uri, ContentValues values) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri uri, ContentValues values, String selection, String[] args) { throw new UnsupportedOperationException(); }
    @Override public int delete(Uri uri, String selection, String[] args) { throw new UnsupportedOperationException(); }
}
