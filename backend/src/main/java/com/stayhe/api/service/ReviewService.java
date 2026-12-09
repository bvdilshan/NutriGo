package com.stayhe.api.service;

import com.stayhe.api.dto.ReviewRequest;
import com.stayhe.api.dto.ReviewResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ReviewService {

    Page<ReviewResponse> getReviewsForProduct(String productId, Pageable pageable);

    ReviewResponse addOrUpdateReview(String productId, String userId, ReviewRequest request);

    void deleteReview(String productId, String reviewId, String requesterId, boolean isAdmin);
}
