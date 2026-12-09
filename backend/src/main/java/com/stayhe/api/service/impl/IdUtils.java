package com.stayhe.api.service.impl;

import com.stayhe.api.exception.ResourceNotFoundException;
import org.springframework.util.StringUtils;

import java.util.Optional;

/**
 * Shared helper for parsing string path/DTO identifiers into relational {@link Long} primary keys.
 */
final class IdUtils {

    private IdUtils() {
    }

    static Long parseId(String rawId, String resourceName) {
        return tryParseId(rawId)
                .orElseThrow(() -> new ResourceNotFoundException(resourceName + " not found with id: " + rawId));
    }

    static Optional<Long> tryParseId(String rawId) {
        if (!StringUtils.hasText(rawId)) {
            return Optional.empty();
        }
        try {
            long parsed = Long.parseLong(rawId.trim());
            return parsed > 0 ? Optional.of(parsed) : Optional.empty();
        } catch (NumberFormatException ex) {
            return Optional.empty();
        }
    }
}
