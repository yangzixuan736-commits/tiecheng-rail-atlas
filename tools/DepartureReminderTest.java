package cn.tiecheng.atlas;

import java.time.Instant;
import java.util.TimeZone;
import static cn.tiecheng.atlas.ReminderPolicy.*;

/** Offline tests for the decisions used by DepartureReminder. No Android device or local clock needed. */
public final class DepartureReminderTest {
    private static void check(boolean value) {
        if (!value) throw new AssertionError();
    }

    public static void main(String[] args) {
        long departure = Instant.parse("2026-12-17T16:20:00Z").toEpochMilli();
        long target = departure - 85 * 60000L;
        TimeZone previous = TimeZone.getDefault();
        try {
            for (String zone : new String[] {"Asia/Shanghai","America/Los_Angeles","Pacific/Kiritimati"}) {
                TimeZone.setDefault(TimeZone.getTimeZone(zone));
                check(at("2026-12-18", "00:20") == departure);
                check(at("2026-12-17", "22:55") == target);
                check(at("2026-12-19", "00:20") == departure + 86400000L);
                check(label(target).equals("12-17 22:55"));
            }
        } finally {
            TimeZone.setDefault(previous);
        }
        System.out.println("PASS Shanghai times, previous-day travel and three device zones");
        check(valid("d42", 85) && valid("t42", 2880));
        check(!valid("t42", 2881) && !valid("d42", 2.5) && !valid("t0", 5));
        check(!valid("a42", 1441) && valid("a42", 1440));
        check(!valid("42", 85) && valid("42", 60) && valid("l42", 15) && valid("s42", 5));
        check(card("42").equals("42") && card("p42").equals("42") && card("w42").equals("w42"));
        check(card("d42").equals("42") && card("t42").equals("42") && card("d43").equals("43"));
        System.out.println("PASS per-trip alarm identities, distinct days, tap routing and legacy lead limits");
        check(plan(target-1,target,departure,false,false)==Step.BLOCKED);
        check(plan(target-1,target,departure,false,true)==Step.ARM);
        check(plan(target+1,target,departure,false,true)==Step.LATE);
        check(plan(target+1,target,departure,true,true)==Step.ARM);
        check(plan(departure,target,departure,true,true)==Step.LATE);
        check(plan(departure-500,target,departure-500,true,true)==Step.LATE);
        System.out.println("PASS denied notification, normal scheduling, reboot catch-up and expiry");
        check(fire(target,target,departure,true,"old","new",true)==Step.SKIP);
        check(fire(target,target,departure,false,"old","old",true)==Step.SKIP);
        check(fire(target,target,departure,true,"","",true)==Step.SEND);
        check(fire(target-1,target,departure,true,"new","new",true)==Step.ARM);
        check(fire(target,target,departure,true,"new","new",false)==Step.BLOCKED);
        check(fire(target+60000,target,departure,true,"new","new",true)==Step.SEND);
        check(delayed(target+60000,target) && !delayed(target+59999,target));
        check(fire(departure,target,departure,true,"new","new",true)==Step.LATE);
        System.out.println("PASS pending, stale, cancelled, early, blocked, delayed and expired broadcasts");
    }
}
