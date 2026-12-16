package com.hopehaven.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.regex.Pattern;

public record DemoSupportRequest(
        @NotBlank @Size(max = 140) String donorName,
        @Size(max = 20) String phoneNumber,
        @NotNull @DecimalMin("100") @DecimalMax("10000000") @Digits(integer = 8, fraction = 2) BigDecimal amount,
        @NotBlank @Size(max = 100) String supportArea,
        @NotNull Frequency frequency,
        @NotNull PaymentMethod paymentMethod) {

    private static final Pattern RWANDA_MOBILE_NUMBER = Pattern.compile("^(?:\\+?250|0)?7\\d{8}$");

    @AssertTrue(message = "Enter a valid Rwanda mobile number for MTN MoMo demo payments.")
    @JsonIgnore
    public boolean isMobileNumberValidForMethod() {
        return paymentMethod != PaymentMethod.MTN_MOMO
                || (phoneNumber != null && RWANDA_MOBILE_NUMBER.matcher(
                        phoneNumber.trim().replaceAll("[\\s-]", "")).matches());
    }

    public enum Frequency {
        ONE_TIME,
        MONTHLY
    }

    public enum PaymentMethod {
        MTN_MOMO,
        BANK_CARD_DEMO
    }
}
