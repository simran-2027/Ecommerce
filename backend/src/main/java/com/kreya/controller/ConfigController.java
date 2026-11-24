package com.kreya.controller;

import com.kreya.service.SettingService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/config")
@RequiredArgsConstructor
public class ConfigController {
    private final SettingService settingService;

    @Value("${razorpay.key-id}")
    private String razorpayKeyId;

    @GetMapping
    public Map<String, Object> config() {
        return Map.of(
                "razorpayKeyId", razorpayKeyId,
                "shippingFee", settingService.shippingFee(),
                "freeShippingThreshold", settingService.freeShippingThreshold(),
                "codEnabled", settingService.codEnabled(),
                "announcementText", settingService.get("announcementText", ""),
                "heroTitle", settingService.get("heroTitle", "Pure & Natural, Straight From Nature"),
                "heroSubtitle", settingService.get("heroSubtitle", "Discover raw honey, premium dry fruits and wellness essentials at Kreya."));
    }
}
