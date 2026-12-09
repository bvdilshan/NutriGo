package com.stayhe.api.repository;

import com.stayhe.api.model.BlogPost;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BlogPostRepository extends JpaRepository<BlogPost, Long> {

    Page<BlogPost> findByCategoryIgnoreCase(String category, Pageable pageable);

    @Query("SELECT DISTINCT b FROM BlogPost b JOIN b.tags t WHERE LOWER(t) LIKE LOWER(CONCAT('%', :tag, '%'))")
    Page<BlogPost> findByTagContainingIgnoreCase(@Param("tag") String tag, Pageable pageable);

    Page<BlogPost> findByTitleContainingIgnoreCaseOrExcerptContainingIgnoreCase(
            String title,
            String excerpt,
            Pageable pageable
    );
}
