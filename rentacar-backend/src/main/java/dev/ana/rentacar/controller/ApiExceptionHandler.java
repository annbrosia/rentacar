package dev.ana.rentacar.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;

import dev.ana.rentacar.exception.CarAlreadyBookedException;
import dev.ana.rentacar.exception.ValidationException;

// SSDF [RV.1]: map business errors to generic HTTP responses (no internal leakage)
@ControllerAdvice
public class ApiExceptionHandler {

    @ResponseStatus(HttpStatus.CONFLICT)
    @ExceptionHandler(CarAlreadyBookedException.class)
    public void handleCarAlreadyBooked() {}

    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(ValidationException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(
                        Map.of(
                                "error", ex.getMessage(),
                                "field", ex.getField()));
    }
}
