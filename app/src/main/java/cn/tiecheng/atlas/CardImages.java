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

    private static File folder(Context context) {
        return new File(context.getCacheDir(), "shared-boarding-cards");
    }

    static void share(Activity activity, String dataUrl) {
        new Thread(() -> {
            try {
                Uri image=prepareImage(activity, dataUrl);
                activity.runOnUiThread(() -> {
                    if (activity.isDestroyed() || activity.isFinishing()) return;
                    Intent send = new Intent(Intent.ACTION_SEND).setType("image/png");
                    send.putExtra(Intent.EXTRA_STREAM, image);
                    send.setClipData(ClipData.newRawUri("乘车卡", image));
                    send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    try {
                        activity.startActivity(Intent.createChooser(send, "分享乘车卡"));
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
        File[] previous = folder(context).listFiles();
        if (previous == null) return;
        long cutoff = System.currentTimeMillis() - MAX_AGE_MS;
        for (File f : previous) {
            if (f.isFile() && f.lastModified() < cutoff) f.delete();
        }
    }

    private static Uri prepareImage(Activity activity, String dataUrl) throws IOException {
        if (dataUrl == null || dataUrl.length() > 6_000_000 || !dataUrl.startsWith(PREFIX)) {
            throw new IllegalArgumentException("invalid card");
        }
        byte[] bytes = Base64.decode(dataUrl.substring(PREFIX.length()), Base64.DEFAULT);
        BitmapFactory.Options options = new BitmapFactory.Options();
        options.inJustDecodeBounds = true;
        BitmapFactory.decodeByteArray(bytes, 0, bytes.length, options);
        if (!"image/png".equals(options.outMimeType) || options.outWidth <= 0 || options.outHeight <= 0
                || options.outWidth > 720 || options.outHeight > 8192) {
            throw new IllegalArgumentException("invalid image");
        }
        File dir = folder(activity);
        if (!dir.isDirectory() && !dir.mkdirs() && !dir.isDirectory()) throw new IOException("cannot create share cache");
        clearExpired(activity);
        String token = UUID.randomUUID().toString() + ".png";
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
                !token.matches("[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.png")) {
            throw new FileNotFoundException();
        }
        File f = new File(folder(getContext()), token);
        if (!f.isFile() || f.lastModified() < System.currentTimeMillis() - MAX_AGE_MS) throw new FileNotFoundException();
        return f;
    }

    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri uri) { return "image/png"; }
    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        if (!"r".equals(mode)) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(card(uri), ParcelFileDescriptor.MODE_READ_ONLY);
    }
    @Override public Cursor query(Uri uri, String[] projection, String selection, String[] args, String sort) {
        String[] columns = projection != null ? projection : new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor cursor = new MatrixCursor(columns);
        try {
            File f = card(uri);
            MatrixCursor.RowBuilder row = cursor.newRow();
            for (String col : columns) {
                if (OpenableColumns.DISPLAY_NAME.equals(col)) row.add("铁程乘车卡.png");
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
