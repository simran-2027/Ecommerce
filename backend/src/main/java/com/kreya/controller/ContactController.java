package com.kreya.controller;

import com.kreya.model.dto.EnquiryRequest;
import com.kreya.model.entity.Enquiry;
import com.kreya.service.EnquiryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ContactController {
    private final EnquiryService enquiryService;

    @PostMapping("/contact")
    public Enquiry submit(@Valid @RequestBody EnquiryRequest req) {
        return enquiryService.submit(req);
    }
}
