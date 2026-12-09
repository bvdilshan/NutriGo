package com.stayhe.api.mapper;

import com.stayhe.api.dto.BlogPostResponse;
import com.stayhe.api.model.BlogPost;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;

@Component
public class BlogPostMapper {

    public BlogPostResponse toResponse(BlogPost post) {
        List<String> tags = post.getTags() != null
                ? List.copyOf(post.getTags())
                : Collections.emptyList();

        return new BlogPostResponse(
                post.getId() != null ? String.valueOf(post.getId()) : null,
                post.getTitle(),
                post.getExcerpt(),
                post.getContent(),
                post.getCategory(),
                tags,
                post.getImageUrl(),
                post.getAuthorName(),
                post.getPublishedDate()
        );
    }
}
