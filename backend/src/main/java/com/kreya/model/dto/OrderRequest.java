package com.kreya.model.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;
import java.util.List;

public record OrderRequest(
        @NotNull Long addressId,
        String paymentMethod,          // RAZORPAY or COD (default RAZORPAY)
        String notes,
        List<@NotNull Item> items) {

    public record Item(@NotNull Long productId, @Positive int quantity) {}

    public record AddressPayload(
            String fullName, String phone, String line1, String line2,
            String city, String state, @PositiveOrZero String pincode) {}
}
