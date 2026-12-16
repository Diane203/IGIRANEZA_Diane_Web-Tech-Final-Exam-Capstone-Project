package com.hopehaven.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

/** Turns common request failures into short JSON messages that the interface can show as they are. */
@RestControllerAdvice
public class ApiExceptionHandler {

    private static final Logger LOG = LoggerFactory.getLogger(ApiExceptionHandler.class);

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<Map<String, Object>> handleInvalidFields(MethodArgumentNotValidException exception) {
        String message = exception.getBindingResult().getFieldErrors().stream()
                .map(ApiExceptionHandler::describe)
                .distinct()
                .sorted()
                .collect(Collectors.joining(" "));
        return respond(HttpStatus.BAD_REQUEST, message.isEmpty() ? "Check the submitted values." : message);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    ResponseEntity<Map<String, Object>> handleUnreadableBody(HttpMessageNotReadableException exception) {
        LOG.debug("Unreadable request body", exception);
        return respond(HttpStatus.BAD_REQUEST,
                "The submitted data could not be read. Check dates, numbers, and selected options.");
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<Map<String, Object>> handleConflict(DataIntegrityViolationException exception) {
        LOG.warn("Database rejected a change", exception);
        return respond(HttpStatus.CONFLICT, "This change conflicts with existing data and was not saved.");
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    ResponseEntity<Map<String, Object>> handleLargeUpload(MaxUploadSizeExceededException exception) {
        return respond(HttpStatus.PAYLOAD_TOO_LARGE, "The image is too large. The limit is 5 MB.");
    }

    private static String describe(FieldError error) {
        String message = String.valueOf(error.getDefaultMessage());
        if (!message.isEmpty() && Character.isUpperCase(message.charAt(0))) return message;
        String words = error.getField().replaceAll("([a-z])([A-Z])", "$1 $2").toLowerCase(Locale.ROOT);
        return Character.toUpperCase(words.charAt(0)) + words.substring(1) + " " + message + ".";
    }

    private static ResponseEntity<Map<String, Object>> respond(HttpStatus status, String message) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", status.value());
        body.put("error", status.getReasonPhrase());
        body.put("message", message);
        return ResponseEntity.status(status).body(body);
    }
}
