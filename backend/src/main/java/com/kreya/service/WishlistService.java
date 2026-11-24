package com.kreya.service;

import com.kreya.exception.ResourceNotFoundException;
import com.kreya.model.entity.Product;
import com.kreya.model.entity.User;
import com.kreya.model.entity.WishlistItem;
import com.kreya.repository.ProductRepository;
import com.kreya.repository.WishlistItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


@Service
@RequiredArgsConstructor
public class WishlistService {
    private final WishlistItemRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final UserService userService;

    private Authentication auth() {
        return SecurityContextHolder.getContext().getAuthentication();
    }

    @Transactional(readOnly = true)
    public Page<WishlistItem> list(int page, int size) {
        return wishlistRepository.findByUserId(
                userService.currentUser(auth()).getId(), PageRequest.of(page, size));
    }

    @Transactional
    public WishlistItem add(Long productId) {
        User user = userService.currentUser(auth());
        if (wishlistRepository.findByUserIdAndProductId(user.getId(), productId).isPresent()) {
            throw new com.kreya.exception.BadRequestException("Already in wishlist");
        }
        Product product = productRepository.findByIdAndActiveTrue(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        return wishlistRepository.save(WishlistItem.builder().user(user).product(product).build());
    }

    @Transactional
    public void remove(Long productId) {
        User user = userService.currentUser(auth());
        WishlistItem item = wishlistRepository.findByUserIdAndProductId(user.getId(), productId)
                .orElseThrow(() -> new ResourceNotFoundException("Not in wishlist"));
        wishlistRepository.delete(item);
    }
}
