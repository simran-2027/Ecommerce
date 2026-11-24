package com.kreya.controller;

import com.kreya.model.dto.CartItemRequest;
import com.kreya.model.entity.Cart;
import com.kreya.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {
    private final CartService cartService;

    @GetMapping
    public Cart get() {
        return cartService.getCart();
    }

    @PostMapping("/items")
    public Cart add(@Valid @RequestBody CartItemRequest req) {
        return cartService.addItem(req.productId(), req.quantity());
    }

    @PutMapping("/items/{productId}")
    public Cart update(@PathVariable Long productId, @RequestParam int quantity) {
        return cartService.updateItem(productId, quantity);
    }

    @DeleteMapping("/items/{productId}")
    public Cart remove(@PathVariable Long productId) {
        return cartService.removeItem(productId);
    }

    @DeleteMapping
    public void clear() {
        cartService.clear();
    }
}
