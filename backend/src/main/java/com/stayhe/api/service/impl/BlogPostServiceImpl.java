package com.stayhe.api.service.impl;

import com.stayhe.api.dto.BlogPostRequest;
import com.stayhe.api.dto.BlogPostResponse;
import com.stayhe.api.exception.ResourceNotFoundException;
import com.stayhe.api.mapper.BlogPostMapper;
import com.stayhe.api.model.BlogPost;
import com.stayhe.api.repository.BlogPostRepository;
import com.stayhe.api.service.BlogPostService;
import com.stayhe.api.service.StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Manages Stayhe healthy nutrition guides and editorial blog posts.
 */
@Service
@RequiredArgsConstructor
public class BlogPostServiceImpl implements BlogPostService {

    private static final String BLOGS_PREFIX = "uploads";

    private final BlogPostRepository blogPostRepository;
    private final StorageService storageService;
    private final BlogPostMapper blogPostMapper;

    @Override
    @Transactional(readOnly = true)
    public Page<BlogPostResponse> getBlogPosts(String search, String category, String tag, Pageable pageable) {
        Page<BlogPost> page;
        if (StringUtils.hasText(search)) {
            String term = search.trim();
            page = blogPostRepository.findByTitleContainingIgnoreCaseOrExcerptContainingIgnoreCase(term, term, pageable);
        } else if (StringUtils.hasText(category)) {
            page = blogPostRepository.findByCategoryIgnoreCase(category.trim(), pageable);
        } else if (StringUtils.hasText(tag)) {
            page = blogPostRepository.findByTagContainingIgnoreCase(tag.trim(), pageable);
        } else {
            page = blogPostRepository.findAll(pageable);
        }
        return page.map(blogPostMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public BlogPostResponse getBlogPostById(String id) {
        return blogPostMapper.toResponse(findPost(id));
    }

    @Override
    @Transactional
    public BlogPostResponse createBlogPost(BlogPostRequest request, MultipartFile imageFile) {
        String imageUrl = request.imageUrl();
        if (imageFile != null && !imageFile.isEmpty()) {
            imageUrl = storageService.storeImage(imageFile, BLOGS_PREFIX).url();
        }

        BlogPost post = BlogPost.builder()
                .title(request.title().trim())
                .excerpt(request.excerpt().trim())
                .content(request.content().trim())
                .category(request.category().trim())
                .tags(cleanTags(request.tags()))
                .imageUrl(imageUrl)
                .authorName(StringUtils.hasText(request.authorName()) ? request.authorName().trim() : "Stayhe Editorial Team")
                .publishedDate(request.publishedDate() != null ? request.publishedDate() : LocalDate.now())
                .build();

        return blogPostMapper.toResponse(blogPostRepository.save(post));
    }

    @Override
    @Transactional
    public BlogPostResponse updateBlogPost(String id, BlogPostRequest request, MultipartFile imageFile) {
        BlogPost existing = findPost(id);

        if (imageFile != null && !imageFile.isEmpty()) {
            storageService.deleteImageByUrlOrKey(existing.getImageUrl());
            existing.setImageUrl(storageService.storeImage(imageFile, BLOGS_PREFIX).url());
        } else if (request.imageUrl() != null && !request.imageUrl().equals(existing.getImageUrl())) {
            storageService.deleteImageByUrlOrKey(existing.getImageUrl());
            existing.setImageUrl(request.imageUrl());
        }

        existing.setTitle(request.title().trim());
        existing.setExcerpt(request.excerpt().trim());
        existing.setContent(request.content().trim());
        existing.setCategory(request.category().trim());
        existing.setTags(cleanTags(request.tags()));
        if (StringUtils.hasText(request.authorName())) {
            existing.setAuthorName(request.authorName().trim());
        }
        if (request.publishedDate() != null) {
            existing.setPublishedDate(request.publishedDate());
        }

        return blogPostMapper.toResponse(blogPostRepository.save(existing));
    }

    @Override
    @Transactional
    public void deleteBlogPost(String id) {
        BlogPost post = findPost(id);
        storageService.deleteImageByUrlOrKey(post.getImageUrl());
        blogPostRepository.delete(post);
    }

    private BlogPost findPost(String id) {
        Long postId = IdUtils.parseId(id, "Blog post");
        return blogPostRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Blog post not found with id: " + id));
    }

    private List<String> cleanTags(List<String> tags) {
        if (tags == null) {
            return new ArrayList<>();
        }
        return tags.stream()
                .filter(StringUtils::hasText)
                .map(String::trim)
                .distinct()
                .collect(ArrayList::new, ArrayList::add, ArrayList::addAll);
    }
}
