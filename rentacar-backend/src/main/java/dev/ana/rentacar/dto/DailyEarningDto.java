package dev.ana.rentacar.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public class DailyEarningDto {
    private final LocalDate day;
    private final BigDecimal total;

    public DailyEarningDto(LocalDate day, BigDecimal total) {
        this.day = day;
        this.total = total;
    }

    public LocalDate getDay() {
        return day;
    }

    public BigDecimal getTotal() {
        return total;
    }
}
