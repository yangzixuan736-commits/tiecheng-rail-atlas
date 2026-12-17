package cn.tiecheng.atlas;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

/** Beijing rail events have a fixed zone even when the device moves. */
final class ReminderPolicy {
    private static final ZoneId ZONE = ZoneId.of("Asia/Shanghai");
    private static final DateTimeFormatter LABEL =
            DateTimeFormatter.ofPattern("MM-dd HH:mm", Locale.ROOT).withZone(ZONE);

    private ReminderPolicy() {}

    static long at(String day, String time) {
        return LocalDateTime.parse(day+"T"+time).atZone(ZONE).toInstant().toEpochMilli();
    }

    static String label(long when) {
        return LABEL.format(Instant.ofEpochMilli(when));
    }

    static boolean valid(String id, double lead) {
        if (!id.matches("[aspwldt]?[1-9][0-9]{0,15}") || lead != (int)lead || lead < 1) return false;
        switch (id.charAt(0)) {
            case 'd': case 't': return lead <= 2880;
            case 'a': return lead <= 1440;
            default: return lead == 5 || lead == 15 || lead == 30 || lead == 60;
        }
    }

    static String card(String id) {
        // w identifies a waiting-list record. Other prefixes share the saved trip's ID.
        return Character.isDigit(id.charAt(0)) || id.startsWith("w") ? id : id.substring(1);
    }

    enum Step { ARM, SEND, BLOCKED, LATE, SKIP }

    static Step plan(long now, long target, long expires, boolean restore, boolean allowed) {
        if (expires <= now || (!restore && target <= now)) return Step.LATE;
        return allowed ? Step.ARM : Step.BLOCKED;
    }

    static Step fire(long now, long target, long expires, boolean pending, String expected,
                     String received, boolean allowed) {
        // A cancelled/replaced PendingIntent may already be in the receiver's queue.
        if (!pending || !expected.equals(received)) return Step.SKIP;
        Step state = plan(now, target, expires, true, allowed);
        if (state != Step.ARM || now < target) return state;
        return Step.SEND;
    }

    static boolean delayed(long now, long target) {
        return now - target >= 60000L;
    }
}
