package com.kreya.service;

import com.kreya.model.entity.Setting;
import com.kreya.repository.SettingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class SettingService {
    private final SettingRepository settingRepository;

    public static final String SHIPPING_FEE = "shippingFee";
    public static final String FREE_SHIPPING_THRESHOLD = "freeShippingThreshold";
    public static final String COD_ENABLED = "codEnabled";

    @Value("${app.shipping-fee:49}")
    private BigDecimal defaultShippingFee;

    @Value("${app.free-shipping-threshold:999}")
    private BigDecimal defaultFreeShippingThreshold;

    @Transactional(readOnly = true)
    public String get(String key, String defaultValue) {
        return settingRepository.findById(key)
                .map(Setting::getValue)
                .orElse(defaultValue);
    }

    @Transactional(readOnly = true)
    public BigDecimal getDecimal(String key, BigDecimal defaultValue) {
        try {
            return new BigDecimal(get(key, defaultValue.toPlainString()));
        } catch (NumberFormatException e) {
            return defaultValue;
        }
    }

    @Transactional(readOnly = true)
    public BigDecimal shippingFee() {
        return getDecimal(SHIPPING_FEE, defaultShippingFee);
    }

    @Transactional(readOnly = true)
    public BigDecimal freeShippingThreshold() {
        return getDecimal(FREE_SHIPPING_THRESHOLD, defaultFreeShippingThreshold);
    }

    @Transactional
    public void set(String key, String value) {
        Setting s = settingRepository.findById(key)
                .orElseGet(() -> Setting.builder().key(key).build());
        s.setValue(value);
        settingRepository.save(s);
    }

    @Transactional(readOnly = true)
    public boolean codEnabled() {
        return "true".equalsIgnoreCase(get(COD_ENABLED, "true"));
    }

    @Transactional(readOnly = true)
    public Map<String, String> all() {
        Map<String, String> m = new LinkedHashMap<>();
        m.put(SHIPPING_FEE, shippingFee().toPlainString());
        m.put(FREE_SHIPPING_THRESHOLD, freeShippingThreshold().toPlainString());
        m.put(COD_ENABLED, String.valueOf(codEnabled()));
        settingRepository.findAll().forEach(s -> m.putIfAbsent(s.getKey(), s.getValue()));
        return m;
    }

    @Transactional
    public void updateAll(Map<String, String> values) {
        values.forEach(this::set);
    }
}
