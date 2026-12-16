package com.hopehaven.controller;

import com.hopehaven.model.DemoSupportReceipt;
import com.hopehaven.model.DemoSupportRequest;
import com.hopehaven.model.DonationRecord;
import com.hopehaven.model.SponsorRecord;
import com.hopehaven.repository.DonationRecordRepository;
import com.hopehaven.repository.SponsorRecordRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.Locale;
import java.util.UUID;

@RestController
@RequestMapping("/api/support")
public class DemoSupportController {

    private final DonationRecordRepository donations;
    private final SponsorRecordRepository sponsors;

    public DemoSupportController(DonationRecordRepository donations, SponsorRecordRepository sponsors) {
        this.donations = donations;
        this.sponsors = sponsors;
    }

    @PostMapping("/demo")
    @ResponseStatus(HttpStatus.CREATED)
    public DemoSupportReceipt createDemoSupport(@Valid @RequestBody DemoSupportRequest request) {
        String reference = "HH-DEMO-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT);
        String maskedPhone = request.paymentMethod() == DemoSupportRequest.PaymentMethod.MTN_MOMO
                ? maskPhone(request.phoneNumber())
                : null;
        String method = request.paymentMethod() == DemoSupportRequest.PaymentMethod.MTN_MOMO
                ? "MTN MoMo"
                : "BK/Equity card";
        String contactNote = maskedPhone == null ? "" : " Mobile " + maskedPhone + ".";

        if (request.frequency() == DemoSupportRequest.Frequency.ONE_TIME) {
            DonationRecord donation = new DonationRecord();
            donation.setTitle(request.donorName().trim());
            donation.setStatus("PRESENTATION_APPROVED");
            donation.setRecordDate(LocalDate.now());
            donation.setAmount(request.amount());
            donation.setCurrency("RWF");
            donation.setPurpose(request.supportArea().trim());
            donation.setDetails("Presentation checkout. No external payment was processed. " + method + "."
                    + contactNote + " Reference: " + reference);
            donations.save(donation);
        } else {
            SponsorRecord sponsor = new SponsorRecord();
            sponsor.setTitle(request.donorName().trim());
            sponsor.setStatus("PRESENTATION_APPROVED");
            sponsor.setRecordDate(LocalDate.now());
            sponsor.setSupportArea(request.supportArea().trim());
            sponsor.setMonthlyAmount(request.amount());
            sponsor.setCurrency("RWF");
            sponsor.setDetails("Presentation checkout. Monthly commitment only; no recurring payment is scheduled. "
                    + method + "." + contactNote
                    + " Reference: " + reference);
            sponsors.save(sponsor);
        }

        String message = request.frequency() == DemoSupportRequest.Frequency.ONE_TIME
                ? "Support confirmed. A presentation record has been saved; no external payment was processed."
                : "Monthly sponsorship recorded. This is a commitment only; no recurring payment is scheduled.";
        return new DemoSupportReceipt(reference,
                "PRESENTATION_APPROVED",
                false,
                maskedPhone,
                message);
    }

    private String maskPhone(String phoneNumber) {
        if (phoneNumber == null || phoneNumber.isBlank()) return null;
        String digits = phoneNumber.replaceAll("\\D", "");
        return "****" + digits.substring(digits.length() - 4);
    }
}
