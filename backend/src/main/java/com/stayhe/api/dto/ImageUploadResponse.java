package com.stayhe.api.dto;

import java.time.Instant;

/**
 * Metadata returned after storing an uploaded image via the configured storage provider.
 */
public record ImageUploadResponse(
        String id,
        String filename,
        String contentType,
        long size,
        String url,
        Instant createdAt
) {
}
