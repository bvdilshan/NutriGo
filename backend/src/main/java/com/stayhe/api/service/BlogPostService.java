package com.stayhe.api.service;

import com.stayhe.api.dto.BlogPostRequest;
import com.stayhe.api.dto.BlogPostResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

public interface BlogPostService {

    Page<BlogPostResponse> getBlogPosts(String search, String category, String tag, Pageable pageable);

    BlogPostResponse getBlogPostById(String id);

    BlogPostResponse createBlogPost(BlogPostRequest request, MultipartFile imageFile);

    BlogPostResponse updateBlogPost(String id, BlogPostRequest request, MultipartFile imageFile);

    void deleteBlogPost(String id);
}
