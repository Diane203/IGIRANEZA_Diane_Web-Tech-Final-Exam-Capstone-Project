package com.hopehaven.controller;

import com.hopehaven.model.ContactInquiry;
import com.hopehaven.repository.ContactInquiryRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private final ContactInquiryRepository inquiries;

    public ContactController(ContactInquiryRepository inquiries) {
        this.inquiries = inquiries;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ContactInquiry submitInquiry(@Valid @RequestBody ContactInquiry inquiry) {
        inquiry.setId(null);
        inquiry.setStatus("NEW");
        return inquiries.save(inquiry);
    }
}
