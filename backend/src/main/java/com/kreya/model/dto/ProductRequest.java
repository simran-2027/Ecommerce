package com.kreya.model.dto;

import java.math.BigDecimal;

public record ProductRequest(
        String name,
        String description,
        BigDecimal price,
        BigDecimal mrp,
        Integer stock,
        String imageUrl,
        String categoryName,
        Boolean featured,
        Boolean active,
        Boolean codAvailable) {}
