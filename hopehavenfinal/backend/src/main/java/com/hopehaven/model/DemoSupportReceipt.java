package com.hopehaven.model;

public record DemoSupportReceipt(
        String reference,
        String status,
        boolean charged,
        String maskedPhone,
        String message) {
}
