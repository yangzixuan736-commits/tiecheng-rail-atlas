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
import android.util.Base64;
import android.widget.Toast;
import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.UUID;

public final class CardImages extends ContentProvider {
    private static final String AUTHORITY = "cn.tiecheng.atlas.cards";
    private static final String PREFIX = "data:image/png;base64,";
    private static final long MAX_AGE_MS = 24L * 60 * 60 * 1000;
    private static final long CAPTURE_AGE_MS = 30L * 60 * 1000;
    private static final String UUID_NAME = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

    private static File folder(Context context) {
        return new File(context.getCacheDir(), "shared-boarding-cards");
    }

    // A camera gets a temporary grant for one existing JPEG in its own folder.
    // Never grant write access to a shared boarding card or create files on open.
    private static File cameraFolder(Context context) {
        return new File(context.getCacheDir(), "rail-camera");
    }
    static boolean isCameraName(String name) {
        return name != null && name.matches(UUID_NAME+"\\.jpg");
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

    static void share(Activity activity, String dataUrl) {
        new Thread(() -> {
            try {
                Uri image=prepareImage(activity, dataUrl);
                activity.runOnUiThread(() -> {
                    if (activity.isDestroyed() || activity.isFinishing()) return;
                    boolean gif=image.getLastPathSegment().endsWith(".gif");
                    Intent send = new Intent(Intent.ACTION_SEND).setType(gif?"image/gif":"image/png");
                    send.putExtra(Intent.EXTRA_STREAM, image);
                    send.setClipData(ClipData.newRawUri("乘车卡", image));
                    send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    try {
                        activity.startActivity(Intent.createChooser(send, gif?"分享年度足迹动图":"分享铁程图片"));
                    } catch (RuntimeException e) {
                        shareFailed(activity);
                    }
                });
            } catch (IOException | RuntimeException e) {
                activity.runOnUiThread(() -> shareFailed(activity));
            }
        }, "rail-share-image").start();
    }

    private static void shareFailed(Activity activity) {
        if (!activity.isDestroyed() && !activity.isFinishing()) {
            Toast.makeText(activity, "图片分享未完成，可选择复制乘车信息。", Toast.LENGTH_LONG).show();
        }
    }

    static void clearExpired(Context context) {
        File[] shots = cameraFolder(context).listFiles();
        long expired=System.currentTimeMillis()-CAPTURE_AGE_MS;
        if(shots!=null)for(File f:shots)
            if(isCameraName(f.getName())&&f.isFile()&&f.lastModified()<expired)f.delete();
        File[] previous = folder(context).listFiles();
        if (previous == null) return;
        long cutoff = System.currentTimeMillis() - MAX_AGE_MS;
        for (File f : previous) {
            if (f.isFile() && f.lastModified() < cutoff) f.delete();
        }
    }

    private static Uri prepareImage(Activity activity, String dataUrl) throws IOException {
        boolean gif=dataUrl!=null&&dataUrl.startsWith("data:image/gif;base64,");
        if (dataUrl == null || dataUrl.length() > 6_000_000 || (!gif&&!dataUrl.startsWith(PREFIX))) {
            throw new IllegalArgumentException("invalid card");
        }
        byte[] bytes = Base64.decode(dataUrl.substring(PREFIX.length()), Base64.DEFAULT);
        BitmapFactory.Options options = new BitmapFactory.Options();
        options.inJustDecodeBounds = true;
        BitmapFactory.decodeByteArray(bytes, 0, bytes.length, options);
        if (!(gif?"image/gif":"image/png").equals(options.outMimeType) || options.outWidth <= 0 || options.outHeight <= 0
                || options.outWidth > (gif?720:1440) || options.outHeight > (gif?1280:8192)
                || (long)options.outWidth*options.outHeight>6_000_000L
                || (gif&&(bytes.length>4194304||bytes[bytes.length-1]!=0x3b))) {
            throw new IllegalArgumentException("invalid image");
        }
        File dir = folder(activity);
        if (!dir.isDirectory() && !dir.mkdirs() && !dir.isDirectory()) throw new IOException("cannot create share cache");
        clearExpired(activity);
        String token = UUID.randomUUID().toString() + (gif?".gif":".png");
        File file = new File(dir, token);
        try (FileOutputStream out = new FileOutputStream(file)) {
            out.write(bytes);
        } catch (IOException e) {
            file.delete();
            throw e;
        }
        return new Uri.Builder().scheme("content").authority(AUTHORITY).appendPath(token).build();
    }

    private File card(Uri uri) throws FileNotFoundException {
        String token = uri.getLastPathSegment();
        if (!AUTHORITY.equals(uri.getAuthority()) || uri.getPathSegments().size() != 1 || token == null ||
                !token.matches(UUID_NAME+"\\.(png|gif)")) {
            throw new FileNotFoundException();
        }
        File f = new File(folder(getContext()), token);
        if (!f.isFile() || f.lastModified() < System.currentTimeMillis() - MAX_AGE_MS) throw new FileNotFoundException();
        return f;
    }

    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri uri) { return capture(uri)?"image/jpeg":String.valueOf(uri.getLastPathSegment()).endsWith(".gif")?"image/gif":"image/png"; }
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
                if (OpenableColumns.DISPLAY_NAME.equals(col)) row.add(camera?"列车照片.jpg":"铁程乘车卡.png");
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
