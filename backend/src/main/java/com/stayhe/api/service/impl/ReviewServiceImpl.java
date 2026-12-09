package com.stayhe.api.service.impl;

import com.stayhe.api.dto.ReviewRequest;
import com.stayhe.api.dto.ReviewResponse;
import com.stayhe.api.exception.ForbiddenException;
import com.stayhe.api.exception.ResourceNotFoundException;
import com.stayhe.api.mapper.ReviewMapper;
import com.stayhe.api.model.Product;
import com.stayhe.api.model.Review;
import com.stayhe.api.model.User;
import com.stayhe.api.repository.ProductRepository;
import com.stayhe.api.repository.ReviewRepository;
import com.stayhe.api.repository.UserRepository;
import com.stayhe.api.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

/**
 * Manages product feedback and automatically synchronizes aggregate product ratings.
 */
@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ReviewMapper reviewMapper;

    @Override
    @Transactional(readOnly = true)
    public Page<ReviewResponse> getReviewsForProduct(String productId, Pageable pageable) {
        Long prodId = IdUtils.parseId(productId, "Product");
        if (!productRepository.existsById(prodId)) {
            throw new ResourceNotFoundException("Product not found with id: " + productId);
        }
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(prodId, pageable)
                .map(reviewMapper::toResponse);
    }

    @Override
    @Transactional
    public ReviewResponse addOrUpdateReview(String productId, String userId, ReviewRequest request) {
        Long prodId = IdUtils.parseId(productId, "Product");
        Long usrId = IdUtils.parseId(userId, "User");

        Product product = productRepository.findById(prodId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        User user = userRepository.findById(usrId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        String displayName = (user.getFirstName() + " " + user.getLastName()).trim();

        Review review = reviewRepository.findByProductIdAndUserId(prodId, usrId)
                .orElseGet(() -> Review.builder()
                        .product(product)
                        .user(user)
                        .build());

        review.setUserName(displayName.isEmpty() ? user.getEmail() : displayName);
        review.setRating(request.rating());
        review.setComment(request.comment().trim());

        Review saved = reviewRepository.saveAndFlush(review);
        recalculateProductRating(product);
        return reviewMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public void deleteReview(String productId, String reviewId, String requesterId, boolean isAdmin) {
        Long prodId = IdUtils.parseId(productId, "Product");
        Long revId = IdUtils.parseId(reviewId, "Review");

        Product product = productRepository.findById(prodId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        Review review = reviewRepository.findById(revId)
                .filter(r -> r.getProduct() != null && prodId.equals(r.getProduct().getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Review not found with id: " + reviewId));

        String reviewOwnerId = review.getUser() != null ? String.valueOf(review.getUser().getId()) : "";
        if (!isAdmin && !reviewOwnerId.equals(requesterId)) {
            throw new ForbiddenException("You can only delete your own product review");
        }

        reviewRepository.delete(review);
        reviewRepository.flush();
        recalculateProductRating(product);
    }

    private void recalculateProductRating(Product product) {
        List<Review> reviews = reviewRepository.findByProductId(product.getId());
        if (reviews.isEmpty()) {
            product.setRating(0.0);
            product.setReviewCount(0);
        } else {
            double avg = reviews.stream()
                    .mapToInt(Review::getRating)
                    .average()
                    .orElse(0.0);
            double rounded = BigDecimal.valueOf(avg)
                    .setScale(2, RoundingMode.HALF_UP)
                    .doubleValue();
            product.setRating(rounded);
            product.setReviewCount(reviews.size());
        }
        productRepository.save(product);
    }
}
