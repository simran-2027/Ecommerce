package com.kreya.service;

import com.kreya.exception.BadRequestException;
import com.kreya.exception.ResourceNotFoundException;
import com.kreya.model.dto.ReviewRequest;
import com.kreya.model.entity.Product;
import com.kreya.model.entity.Review;
import com.kreya.model.entity.User;
import com.kreya.repository.ProductRepository;
import com.kreya.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


@Service
@RequiredArgsConstructor
public class ReviewService {
    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserService userService;

    private Authentication auth() {
        return SecurityContextHolder.getContext().getAuthentication();
    }

    @Transactional(readOnly = true)
    public Page<Review> forProduct(Long productId, int page, int size) {
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId, PageRequest.of(page, size));
    }

    @Transactional
    public Review add(Long productId, ReviewRequest req) {
        User user = userService.currentUser(auth());
        Product product = productRepository.findByIdAndActiveTrue(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        Review review = reviewRepository.findByProductIdAndUserId(productId, user.getId())
                .orElseGet(() -> Review.builder().product(product).user(user).build());
        review.setRating(req.rating());
        review.setComment(req.comment());
        return reviewRepository.save(review);
    }

    @Transactional
    public void delete(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));
        User user = userService.currentUser(auth());
        if (!review.getUser().getId().equals(user.getId()) && user.getRole() != User.Role.ADMIN) {
            throw new BadRequestException("Cannot delete this review");
        }
        reviewRepository.delete(review);
    }
}
