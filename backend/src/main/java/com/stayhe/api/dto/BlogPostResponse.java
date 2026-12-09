package com.stayhe.api.dto;

import java.time.LocalDate;
import java.util.List;

/**
 * Public response DTO for a Stayhe healthy guide / blog post.
 */
public record BlogPostResponse(
        String id,
        String title,
        String excerpt,
        String content,
        String category,
        List<String> tags,
        String imageUrl,
        String authorName,
        LocalDate publishedDate
) {
}
