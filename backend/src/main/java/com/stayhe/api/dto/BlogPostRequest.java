package com.stayhe.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

/**
 * Request payload for creating or updating a healthy guide / blog post.
 */
public record BlogPostRequest(
        @NotBlank(message = "Blog post title is required")
        @Size(max = 200, message = "Title must not exceed 200 characters")
        String title,

        @NotBlank(message = "Excerpt is required")
        @Size(max = 500, message = "Excerpt must not exceed 500 characters")
        String excerpt,

        @NotBlank(message = "Content is required")
        String content,

        @NotBlank(message = "Category is required")
        @Size(max = 80, message = "Category must not exceed 80 characters")
        String category,

        List<String> tags,

        @Size(max = 500, message = "Image URL must not exceed 500 characters")
        String imageUrl,

        @Size(max = 100, message = "Author name must not exceed 100 characters")
        String authorName,

        LocalDate publishedDate
) {
}
