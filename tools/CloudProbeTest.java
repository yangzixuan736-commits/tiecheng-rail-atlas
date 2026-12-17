package cn.tiecheng.atlas;

import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

/** JVM only. A real ephemeral API port may be supplied by tests.postgres_smoke. */
public final class CloudProbeTest {
    private static final String PATH = "/api/v1/capabilities";

    private static void check(boolean value) {
        if (!value) throw new AssertionError();
    }

    private static String query(int port, int status) throws Exception {
        String id = UUID.randomUUID().toString();
        LinkedBlockingQueue<String> replies = new LinkedBlockingQueue<>();
        try (CloudProbe probe = new CloudProbe("http://127.0.0.1:" + port + PATH,
                (key, code, body) -> replies.offer(key + "/" + code + "/" + body))) {
            probe.start(id);
            String actual = replies.poll(8, TimeUnit.SECONDS);
            String prefix = id + "/" + status + "/";
            check(actual != null && actual.startsWith(prefix));
            return actual.substring(prefix.length());
        }
    }

    public static void main(String[] args) throws Exception {
        if (args.length == 2) {
            int status = Integer.parseInt(args[1]);
            String body = query(Integer.parseInt(args[0]), status);
            check(status == 200 ? body.contains("\"orders\":false") : body.isEmpty());
            System.out.println("PASS Android HTTP transport -> FastAPI " + status);
            return;
        }

        for (String invalid : new String[]{"https://example.invalid/api/v1/capabilities",
                "http://127.0.0.1:1234/private", "http://127.0.0.1:1234" + PATH + "?secret=example"}) {
            try (CloudProbe ignored = new CloudProbe(invalid, (key, code, body) -> {})) {
                throw new AssertionError("Non-local or non-probe URL accepted");
            } catch (IllegalArgumentException expected) { }
        }
        System.out.println("PASS rejects non-loopback and arbitrary targets");

        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        int port = server.getAddress().getPort();
        AtomicInteger hits = new AtomicInteger();
        server.createContext(PATH, exchange -> {
            int which = hits.incrementAndGet();
            check(exchange.getRequestMethod().equals("GET"));
            check(exchange.getRequestURI().toString().equals(PATH));
            check(exchange.getRequestHeaders().getFirst("Authorization") == null);
            String id = exchange.getRequestHeaders().getFirst("X-Request-ID");
            byte[] body = (which == 3 ? "x".repeat(8193) : "{}").getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.getResponseHeaders().set("X-Request-ID", which == 4 ? "bad" : id);
            if (which == 2) exchange.getResponseHeaders().set("Location", PATH);
            exchange.sendResponseHeaders(which == 2 ? 302 : 200, body.length);
            exchange.getResponseBody().write(body);
            exchange.close();
        });
        server.start();
        try {
            check(query(port, 200).equals("{}"));
            for (int i = 0; i < 3; i++) check(query(port, 0).isEmpty());
            check(hits.get() == 4);
            System.out.println("PASS single GET, no redirect, bounded reply size and matched request ID");
        } finally {
            server.stop(0);
        }
        check(query(port, 0).isEmpty());
        System.out.println("PASS unavailable listener yields local-only fallback");
    }
}
