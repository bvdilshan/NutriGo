package com.stayhe.api.controller;

import com.stayhe.api.dto.BlogPostRequest;
import com.stayhe.api.dto.BlogPostResponse;
import com.stayhe.api.service.BlogPostService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * Admin endpoints for creating, updating, and deleting healthy guides and blog posts.
 */
@RestController
@RequestMapping({"/api/admin/blogs", "/api/admin/blog-posts"})
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminBlogController {

    private final BlogPostService blogPostService;
    private final MultipartJsonParser multipartJsonParser;

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<BlogPostResponse> createBlogJson(@Valid @RequestBody BlogPostRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(blogPostService.createBlogPost(request, null));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<BlogPostResponse> createBlogMultipart(
            @RequestPart("blog") String blogJson,
            @RequestPart(value = "file", required = false) MultipartFile file) {
        BlogPostRequest request = multipartJsonParser.parseAndValidate(blogJson, BlogPostRequest.class);
        return ResponseEntity.status(HttpStatus.CREATED).body(blogPostService.createBlogPost(request, file));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<BlogPostResponse> updateBlogJson(
            @PathVariable String id,
            @Valid @RequestBody BlogPostRequest request) {
        return ResponseEntity.ok(blogPostService.updateBlogPost(id, request, null));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<BlogPostResponse> updateBlogMultipart(
            @PathVariable String id,
            @RequestPart("blog") String blogJson,
            @RequestPart(value = "file", required = false) MultipartFile file) {
        BlogPostRequest request = multipartJsonParser.parseAndValidate(blogJson, BlogPostRequest.class);
        return ResponseEntity.ok(blogPostService.updateBlogPost(id, request, file));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBlog(@PathVariable String id) {
        blogPostService.deleteBlogPost(id);
        return ResponseEntity.noContent().build();
    }
}
