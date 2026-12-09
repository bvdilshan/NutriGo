package com.stayhe.api.service.impl;

import com.stayhe.api.dto.ReviewRequest;
import com.stayhe.api.dto.ReviewResponse;
import com.stayhe.api.exception.ForbiddenException;
import com.stayhe.api.mapper.ReviewMapper;
import com.stayhe.api.model.Product;
import com.stayhe.api.model.Review;
import com.stayhe.api.model.User;
import com.stayhe.api.repository.ProductRepository;
import com.stayhe.api.repository.ReviewRepository;
import com.stayhe.api.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReviewServiceImplTest {

    @Mock
    private ReviewRepository reviewRepository;
    @Mock
    private ProductRepository productRepository;
    @Mock
    private UserRepository userRepository;

    private ReviewServiceImpl reviewService;

    @BeforeEach
    void setUp() {
        reviewService = new ReviewServiceImpl(reviewRepository, productRepository, userRepository, new ReviewMapper());
    }

    @Test
    void addOrUpdateReview_updatesProductAverageRatingAndCount() {
        Product product = Product.builder().id(10L).rating(0.0).reviewCount(0).build();
        User user = User.builder().id(1L).firstName("Maya").lastName("Lin").email("maya@stayhe.com").build();

        when(productRepository.findById(10L)).thenReturn(Optional.of(product));
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(reviewRepository.findByProductIdAndUserId(10L, 1L)).thenReturn(Optional.empty());
        when(reviewRepository.saveAndFlush(any(Review.class))).thenAnswer(inv -> {
            Review r = inv.getArgument(0);
            r.setId(99L);
            return r;
        });
        when(reviewRepository.findByProductId(10L)).thenReturn(List.of(
                Review.builder().rating(5).build(),
                Review.builder().rating(4).build()
        ));

        ReviewResponse response = reviewService.addOrUpdateReview("10", "1", new ReviewRequest(5, "Super fresh!"));

        assertThat(response.userName()).isEqualTo("Maya Lin");
        assertThat(product.getRating()).isEqualTo(4.5);
        assertThat(product.getReviewCount()).isEqualTo(2);
        verify(productRepository).save(product);
    }

    @Test
    void deleteReview_rejectsOtherCustomer() {
        Product product = Product.builder().id(10L).build();
        User owner = User.builder().id(1L).build();
        Review review = Review.builder().id(99L).product(product).user(owner).build();

        when(productRepository.findById(10L)).thenReturn(Optional.of(product));
        when(reviewRepository.findById(99L)).thenReturn(Optional.of(review));

        assertThatThrownBy(() -> reviewService.deleteReview("10", "99", "2", false))
                .isInstanceOf(ForbiddenException.class);
    }
}
