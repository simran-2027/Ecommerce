package com.kreya.controller;

import com.kreya.model.dto.PageDto;
import com.kreya.model.dto.ReviewRequest;
import com.kreya.model.entity.Review;
import com.kreya.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ReviewController {
    private final ReviewService reviewService;

    @GetMapping("/products/{productId}/reviews")
    public PageDto<Review> list(@PathVariable Long productId,
                                @RequestParam(defaultValue = "0") int page,
                                @RequestParam(defaultValue = "10") int size) {
        return PageDto.from(reviewService.forProduct(productId, page, size));
    }

    @PostMapping("/products/{productId}/reviews")
    public Review add(@PathVariable Long productId, @Valid @RequestBody ReviewRequest req) {
        return reviewService.add(productId, req);
    }

    @DeleteMapping("/reviews/{reviewId}")
    public void delete(@PathVariable Long reviewId) {
        reviewService.delete(reviewId);
    }
}
