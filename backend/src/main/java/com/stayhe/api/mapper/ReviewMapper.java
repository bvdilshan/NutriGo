package com.stayhe.api.mapper;

import com.stayhe.api.dto.ReviewResponse;
import com.stayhe.api.model.Review;
import org.springframework.stereotype.Component;

@Component
public class ReviewMapper {

    public ReviewResponse toResponse(Review review) {
        String productId = review.getProduct() != null && review.getProduct().getId() != null
                ? String.valueOf(review.getProduct().getId())
                : null;
        String userId = review.getUser() != null && review.getUser().getId() != null
                ? String.valueOf(review.getUser().getId())
                : null;

        return new ReviewResponse(
                review.getId() != null ? String.valueOf(review.getId()) : null,
                productId,
                userId,
                review.getUserName(),
                review.getRating(),
                review.getComment(),
                review.getCreatedAt()
        );
    }
}
