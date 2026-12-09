package com.stayhe.api.repository;

import com.stayhe.api.model.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;

/**
 * Custom dynamic JPA query operations for filtering and recommending products.
 */
public interface ProductRepositoryCustom {

    Page<Product> findFiltered(
            String search,
            Long categoryId,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Double minRating,
            String tag,
            Boolean featured,
            Boolean inStock,
            Pageable pageable
    );

    List<Product> findRelatedProducts(Long productId, Long categoryId, List<String> tags, int limit);
}
