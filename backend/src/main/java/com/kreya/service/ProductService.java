package com.kreya.service;

import com.kreya.exception.BadRequestException;
import com.kreya.exception.ResourceNotFoundException;
import com.kreya.model.dto.ProductRequest;
import com.kreya.model.entity.Category;
import com.kreya.model.entity.Product;
import com.kreya.repository.CategoryRepository;
import com.kreya.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class ProductService {
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    @Transactional(readOnly = true)
    public Page<Product> search(Long categoryId, String search, BigDecimal minPrice,
                                BigDecimal maxPrice, int page, int size, String sort) {
        Sort sorting = switch (sort == null ? "" : sort) {
            case "price_asc" -> Sort.by("price").ascending();
            case "price_desc" -> Sort.by("price").descending();
            case "name" -> Sort.by("name").ascending();
            case "newest" -> Sort.by("createdAt").descending();
            default -> Sort.by("id").descending();
        };
        Pageable pageable = PageRequest.of(page, Math.min(size, 48), sorting);
        return productRepository.search(categoryId, blankToNull(search), minPrice, maxPrice, pageable);
    }

    private String blankToNull(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }

    @Transactional(readOnly = true)
    public Product getById(Long id) {
        return productRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
    }

    @Transactional(readOnly = true)
    public Page<Product> featured(int page, int size) {
        return productRepository.findByFeaturedTrueAndActiveTrue(PageRequest.of(page, size));
    }

    @Transactional(readOnly = true)
    public Page<Category> categories(int page, int size) {
        return categoryRepository.findAll(PageRequest.of(page, size));
    }

    // ---- Admin ----

    @Transactional(readOnly = true)
    public Page<Product> adminList(int page, int size) {
        return productRepository.findAll(PageRequest.of(page, size, Sort.by("id").descending()));
    }

    @Transactional
    public Product create(ProductRequest req) {
        return productRepository.save(toEntity(new Product(), req));
    }

    @Transactional
    public Product update(Long id, ProductRequest req) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        return productRepository.save(toEntity(p, req));
    }

    @Transactional
    public void delete(Long id) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        productRepository.delete(p);
    }

    private Product toEntity(Product p, ProductRequest req) {
        if (req.name() != null) p.setName(req.name());
        if (req.description() != null) p.setDescription(req.description());
        if (req.price() != null) p.setPrice(req.price());
        if (req.mrp() != null) p.setMrp(req.mrp());
        if (req.stock() != null) p.setStock(req.stock());
        if (req.imageUrl() != null) p.setImageUrl(req.imageUrl());
        if (req.featured() != null) p.setFeatured(req.featured());
        if (req.active() != null) p.setActive(req.active());
        if (req.codAvailable() != null) p.setCodAvailable(req.codAvailable());
        if (req.categoryName() != null) {
            Category cat = categoryRepository.findByName(req.categoryName().trim())
                    .orElseGet(() -> categoryRepository.save(Category.builder().name(req.categoryName().trim()).build()));
            p.setCategory(cat);
        }
        return p;
    }

    @Transactional
    public Product adjustStock(Long productId, int delta) {
        Product p = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        p.setStock(p.getStock() + delta);
        if (p.getStock() < 0) throw new BadRequestException("Insufficient stock for product: " + p.getName());
        return productRepository.save(p);
    }
}
