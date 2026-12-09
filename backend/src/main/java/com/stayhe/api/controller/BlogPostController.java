package com.stayhe.api.controller;

import com.stayhe.api.dto.BlogPostResponse;
import com.stayhe.api.service.BlogPostService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Public endpoints for browsing Stayhe healthy guides and blog posts.
 */
@RestController
@RequestMapping({"/api/blogs", "/api/blog-posts"})
@RequiredArgsConstructor
public class BlogPostController {

    private final BlogPostService blogPostService;

    @GetMapping
    public ResponseEntity<Page<BlogPostResponse>> getBlogPosts(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String tag,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "9") int size) {
        Pageable pageable = PageRequest.of(
                Math.max(0, page),
                Math.max(1, Math.min(size, 50)),
                Sort.by(Sort.Direction.DESC, "publishedDate")
        );
        return ResponseEntity.ok(blogPostService.getBlogPosts(search, category, tag, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BlogPostResponse> getBlogPost(@PathVariable String id) {
        return ResponseEntity.ok(blogPostService.getBlogPostById(id));
    }
}
