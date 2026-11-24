package com.kreya.service;

import com.kreya.exception.BadRequestException;
import com.kreya.exception.ResourceNotFoundException;
import com.kreya.model.entity.*;
import com.kreya.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CartService {
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final UserService userService;

    @Transactional
    public Cart getOrCreateCart(User user) {
        return cartRepository.findByUserId(user.getId())
                .orElseGet(() -> cartRepository.save(Cart.builder().user(user).build()));
    }

    @Transactional
    public Cart getCart() {
        return getOrCreateCart(currentUser());
    }

    @Transactional
    public Cart addItem(Long productId, int quantity) {
        if (quantity <= 0) throw new BadRequestException("Quantity must be positive");
        Cart cart = getOrCreateCart(currentUser());
        Product product = productRepository.findByIdAndActiveTrue(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        cart.getItems().stream()
                .filter(i -> i.getProduct().getId().equals(productId))
                .findFirst()
                .ifPresentOrElse(
                        i -> i.setQuantity(i.getQuantity() + quantity),
                        () -> cart.getItems().add(CartItem.builder().cart(cart).product(product).quantity(quantity).build()));
        return cartRepository.save(cart);
    }

    @Transactional
    public Cart updateItem(Long productId, int quantity) {
        Cart cart = getOrCreateCart(currentUser());
        CartItem item = cart.getItems().stream()
                .filter(i -> i.getProduct().getId().equals(productId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Item not in cart"));
        if (quantity <= 0) {
            cart.getItems().remove(item);
        } else {
            item.setQuantity(quantity);
        }
        return cartRepository.save(cart);
    }

    @Transactional
    public Cart removeItem(Long productId) {
        return updateItem(productId, 0);
    }

    @Transactional
    public void clear() {
        Cart cart = getOrCreateCart(currentUser());
        cart.getItems().clear();
        cartRepository.save(cart);
    }

    public List<CartItem> items(Cart cart) {
        return cart.getItems();
    }

    private User currentUser() {
        return userService.currentUser(SecurityContextHolder.getContext().getAuthentication());
    }
}
