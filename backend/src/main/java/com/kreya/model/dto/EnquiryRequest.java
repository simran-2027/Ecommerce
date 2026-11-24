package com.kreya.model.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record EnquiryRequest(
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Size(max = 120) String email,
        @Size(max = 20) String phone,
        @Size(max = 200) String subject,
        @NotBlank String message) {}
