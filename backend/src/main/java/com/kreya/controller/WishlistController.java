package com.kreya.controller;

import com.kreya.model.dto.PageDto;
import com.kreya.model.entity.WishlistItem;
import com.kreya.service.WishlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/wishlist")
@RequiredArgsConstructor
public class WishlistController {
    private final WishlistService wishlistService;

    @GetMapping
    public PageDto<WishlistItem> list(@RequestParam(defaultValue = "0") int page,
                                      @RequestParam(defaultValue = "20") int size) {
        return PageDto.from(wishlistService.list(page, size));
    }

    @PostMapping("/{productId}")
    public WishlistItem add(@PathVariable Long productId) {
        return wishlistService.add(productId);
    }

    @DeleteMapping("/{productId}")
    public void remove(@PathVariable Long productId) {
        wishlistService.remove(productId);
    }
}
