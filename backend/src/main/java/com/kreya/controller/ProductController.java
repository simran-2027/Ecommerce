package com.kreya.controller;

import com.kreya.model.dto.PageDto;
import com.kreya.model.entity.Category;
import com.kreya.model.entity.Product;
import com.kreya.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ProductController {
    private final ProductService productService;

    @GetMapping("/products")
    public PageDto<Product> search(@RequestParam(required = false) Long categoryId,
                                   @RequestParam(required = false) String search,
                                   @RequestParam(required = false) BigDecimal minPrice,
                                   @RequestParam(required = false) BigDecimal maxPrice,
                                   @RequestParam(defaultValue = "0") int page,
                                   @RequestParam(defaultValue = "12") int size,
                                   @RequestParam(defaultValue = "newest") String sort) {
        return PageDto.from(productService.search(categoryId, search, minPrice, maxPrice, page, size, sort));
    }

    @GetMapping("/products/featured")
    public PageDto<Product> featured(@RequestParam(defaultValue = "0") int page,
                                     @RequestParam(defaultValue = "8") int size) {
        return PageDto.from(productService.featured(page, size));
    }

    @GetMapping("/products/{id}")
    public Product get(@PathVariable Long id) {
        return productService.getById(id);
    }

    @GetMapping("/categories")
    public PageDto<Category> categories(@RequestParam(defaultValue = "0") int page,
                                        @RequestParam(defaultValue = "50") int size) {
        return PageDto.from(productService.categories(page, size));
    }
}
