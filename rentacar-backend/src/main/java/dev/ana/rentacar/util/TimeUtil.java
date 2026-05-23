package dev.ana.rentacar.util;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;

public final class TimeUtil {
    // SSDF [PW.1]: prevent instantiation of utility class
    private TimeUtil() {}

    public static DayWindow todayWindowUtc() {
        final var nowUtc = ZonedDateTime.now(ZoneOffset.UTC);
        final var startOfDay = nowUtc.toLocalDate().atStartOfDay(ZoneOffset.UTC);
        final var endOfDay = startOfDay.plusDays(1);

        return new DayWindow(startOfDay.toInstant(), endOfDay.toInstant());
    }

    public static Instant weekStartUtc() {
        final var nowUtc = ZonedDateTime.now(ZoneOffset.UTC);
        final var startOfDay = nowUtc.toLocalDate().atStartOfDay(ZoneOffset.UTC);
        return startOfDay.minusDays(7).toInstant();
    }

    public static LocalDate todayUtc() {
        return LocalDate.now(ZoneOffset.UTC);
    }
}
