package dev.ana.rentacar.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.Instant;

import org.springframework.stereotype.Service;

import dev.ana.rentacar.entity.Car;
import dev.ana.rentacar.entity.Insurance;

@Service
public class PricingService {
    private static final BigDecimal TAX_RATE = BigDecimal.valueOf(0.1);

    // SSDF [PW.1]: do pricing rules in one trusted place, not in UI
    public BigDecimal calculateTotalPrice(
            Car car, Insurance insurance, Instant pickupAt, Instant dropoffAt) {
        final var days = Math.max(1, Duration.between(pickupAt, dropoffAt).toDays());
        var total = BigDecimal.ZERO;

        total = total.add(car.getDailyRentalPrice().multiply(BigDecimal.valueOf(days)));
        total = total.add(insurance.getPricePerDay().multiply(BigDecimal.valueOf(days)));
        total = total.add(calculateTax(total));

        return total.setScale(2, RoundingMode.HALF_UP);
    }

    public BigDecimal calculateTax(BigDecimal amount) {
        return amount.multiply(TAX_RATE).setScale(2, RoundingMode.HALF_UP);
    }

    public BigDecimal getTaxRate() {
        return TAX_RATE;
    }

    public BigDecimal calculatePriceWithoutTax(BigDecimal totalAmount) {
        return totalAmount.divide(BigDecimal.ONE.add(TAX_RATE), 2, RoundingMode.HALF_UP);
    }
}
