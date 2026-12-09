package com.stayhe.api.controller;

import com.stayhe.api.exception.BadRequestException;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Validator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

import java.util.Set;

/**
 * Helper for deserializing and validating JSON parts inside multipart/form-data requests.
 */
@Component
@RequiredArgsConstructor
public class MultipartJsonParser {

    private final ObjectMapper objectMapper;
    private final Validator validator;

    public <T> T parseAndValidate(String json, Class<T> targetType) {
        if (json == null || json.isBlank()) {
            throw new BadRequestException("Required JSON part must not be blank");
        }

        T parsed;
        try {
            parsed = objectMapper.readValue(json, targetType);
        } catch (JacksonException ex) {
            throw new BadRequestException("Invalid JSON format in multipart request");
        }

        Set<ConstraintViolation<T>> violations = validator.validate(parsed);
        if (!violations.isEmpty()) {
            throw new ConstraintViolationException(violations);
        }
        return parsed;
    }
}
