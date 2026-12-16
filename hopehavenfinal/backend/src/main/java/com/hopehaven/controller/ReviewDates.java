package com.hopehaven.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.Objects;

/** The rule for every "next review" date: it must be tomorrow or later. */
final class ReviewDates {

    private ReviewDates() {
    }

    /**
     * @param requested the date sent by the user, or null when no review is planned
     * @param saved     the date already stored, or null for a new record. An unchanged date is accepted, because
     *                  a record must stay editable after its review day has arrived.
     */
    static void requireFuture(LocalDate requested, LocalDate saved) {
        if (requested == null || Objects.equals(requested, saved)) return;
        if (!requested.isAfter(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Next review date must be tomorrow or later.");
        }
    }
}
