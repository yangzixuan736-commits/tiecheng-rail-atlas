package cn.tiecheng.atlas;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.Proxy;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.regex.Pattern;

/** One fixed local GET. The WebView cannot supply a URL, a body or credentials. */
final class CloudProbe implements AutoCloseable {
    interface Listener {
        void result(String id, int code, String body);
    }

    private static final int LIMIT = 8192;
    private static final Pattern ID = Pattern.compile(
            "[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}");
    private final URL endpoint;
    private final Listener listener;
    private final ThreadPoolExecutor queue = new ThreadPoolExecutor(
            1, 1, 10L, TimeUnit.SECONDS, new ArrayBlockingQueue<>(1),
            new ThreadPoolExecutor.DiscardOldestPolicy());
    private volatile Job current;

    CloudProbe(String address, Listener listener) {
        if (!address.matches("http://127[.]0[.]0[.]1:[1-9][0-9]{0,4}/api/v1/capabilities"))
            throw new IllegalArgumentException("Invalid local endpoint");
        try {
            this.endpoint = new URL(address);
        } catch (IOException invalid) {
            throw new IllegalArgumentException("Invalid local endpoint");
        }
        if (endpoint.getPort() > 65535) throw new IllegalArgumentException("Invalid port");
        this.listener = listener;
        queue.allowCoreThreadTimeOut(true);
    }

    synchronized void start(String id) {
        if (queue.isShutdown() || id == null || !ID.matcher(id).matches()) return;
        cancel();
        current = new Job(id);
        queue.execute(current);
    }

    synchronized void cancel() {
        Job old = current;
        current = null;
        queue.getQueue().clear();
        HttpURLConnection request = old == null ? null : old.request;
        // Some implementations wait for an active read in disconnect(). Never do this on the UI thread.
        if (request != null) new Thread(request::disconnect, "cloud-cancel").start();
    }

    @Override public synchronized void close() {
        cancel();
        queue.shutdownNow();
    }

    private final class Job implements Runnable {
        final String id;
        volatile HttpURLConnection request;
        Job(String id) { this.id = id; }

        @Override public void run() {
            int status = 0;
            String body = "";
            try {
                if (current != this) return;
                HttpURLConnection c = (HttpURLConnection) endpoint.openConnection(Proxy.NO_PROXY);
                request = c;
                c.setRequestMethod("GET");
                c.setInstanceFollowRedirects(false);
                c.setUseCaches(false);
                c.setConnectTimeout(1200);
                c.setReadTimeout(3000);
                c.setRequestProperty("Accept", "application/json");
                c.setRequestProperty("Accept-Encoding", "identity");
                c.setRequestProperty("X-Request-ID", id);
                if (current != this) return;
                long started = System.nanoTime();
                int code = c.getResponseCode();
                if (!id.equals(c.getHeaderField("X-Request-ID"))) throw new IOException();
                if (code == 503) {
                    status = 503;
                } else if (code == 200) {
                    String mime = c.getContentType();
                    if (mime == null || !"application/json".equalsIgnoreCase(mime.split(";", 2)[0].trim())
                            || c.getContentLength() > LIMIT) throw new IOException();
                    ByteArrayOutputStream data = new ByteArrayOutputStream();
                    try (InputStream input = c.getInputStream()) {
                        byte[] buffer = new byte[1024];
                        int count;
                        while ((count = input.read(buffer)) != -1) {
                            if (current != this) return;
                            if (data.size() + count > LIMIT || System.nanoTime() - started > 4_000_000_000L)
                                throw new IOException();
                            data.write(buffer, 0, count);
                        }
                    }
                    body = new String(data.toByteArray(), StandardCharsets.UTF_8);
                    status = 200;
                }
            } catch (IOException | RuntimeException unavailable) {
                status = 0;
            } finally {
                HttpURLConnection finished = request;
                request = null;
                if (finished != null) finished.disconnect();
            }
            synchronized (CloudProbe.this) {
                if (current != this) return;
                current = null;
                listener.result(id, status, body);
            }
        }
    }
}
