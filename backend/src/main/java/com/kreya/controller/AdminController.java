package com.kreya.controller;

import com.kreya.model.dto.OrderStatusRequest;
import com.kreya.model.dto.PageDto;
import com.kreya.model.dto.ProductRequest;
import com.kreya.model.entity.Order;
import com.kreya.model.entity.Product;
import com.kreya.model.entity.User;
import com.kreya.service.AdminService;
import com.kreya.service.EnquiryService;
import com.kreya.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {
    private final AdminService adminService;
    private final ProductService productService;
    private final EnquiryService enquiryService;
    private final com.kreya.service.SettingService settingService;
    private final com.kreya.repository.OrderItemRepository orderItemRepository;
    private final com.kreya.repository.PaymentRepository paymentRepository;
    private final com.kreya.repository.OrderRepository orderRepository;

    // ---- Dashboard ----
    @GetMapping("/stats")
    public Map<String, Object> stats() {
        return adminService.stats();
    }

    // ---- Products ----
    @GetMapping("/products")
    public PageDto<Product> products(@RequestParam(defaultValue = "0") int page,
                                     @RequestParam(defaultValue = "20") int size) {
        return PageDto.from(productService.adminList(page, size));
    }

    @PostMapping("/products")
    public Product createProduct(@RequestBody ProductRequest req) {
        return productService.create(req);
    }

    @PutMapping("/products/{id}")
    public Product updateProduct(@PathVariable Long id, @RequestBody ProductRequest req) {
        return productService.update(id, req);
    }

    @DeleteMapping("/products/{id}")
    public void deleteProduct(@PathVariable Long id) {
        productService.delete(id);
    }

    // ---- Orders ----
    @GetMapping("/orders")
    public PageDto<Order> orders(@RequestParam(required = false) Order.OrderStatus status,
                                 @RequestParam(defaultValue = "0") int page,
                                 @RequestParam(defaultValue = "20") int size) {
        return PageDto.from(adminService.listOrders(status, page, size));
    }

    @PatchMapping("/orders/{id}/status")
    public Order updateOrderStatus(@PathVariable Long id, @Valid @RequestBody OrderStatusRequest req) {
        return adminService.updateOrderStatus(id, Order.OrderStatus.valueOf(req.status().toUpperCase()));
    }

    // ---- Users ----
    @GetMapping("/users")
    public PageDto<User> users(@RequestParam(defaultValue = "0") int page,
                               @RequestParam(defaultValue = "20") int size) {
        return PageDto.from(adminService.listUsers(page, size));
    }

    @PatchMapping("/users/{id}/enabled")
    public void setUserEnabled(@PathVariable Long id, @RequestParam boolean enabled) {
        adminService.setUserEnabled(id, enabled);
    }

    // ---- Settings ----
    @GetMapping("/settings")
    public Map<String, String> getSettings() {
        return settingService.all();
    }

    @PutMapping("/settings")
    public Map<String, String> updateSettings(@RequestBody Map<String, String> values) {
        settingService.updateAll(values);
        return settingService.all();
    }

    // ---- Payments ----
    @GetMapping("/payments")
    public PageDto<com.kreya.model.entity.Payment> payments(@RequestParam(defaultValue = "0") int page,
                                                            @RequestParam(defaultValue = "20") int size) {
        return PageDto.from(paymentRepository.findAll(
                org.springframework.data.domain.PageRequest.of(page, size,
                        org.springframework.data.domain.Sort.by("createdAt").descending())));
    }

    // ---- Reports ----
    @GetMapping("/reports/summary")
    public Map<String, Object> reportSummary() {
        Map<String, Object> m = new HashMap<>();
        m.putAll(adminService.stats());
        m.put("revenue", orderRepository.revenueByStatuses(java.util.List.of(
                Order.OrderStatus.CONFIRMED, Order.OrderStatus.PROCESSING,
                Order.OrderStatus.SHIPPED, Order.OrderStatus.DELIVERED)));
        java.util.List<Object[]> top = orderItemRepository.topProducts(
                org.springframework.data.domain.PageRequest.of(0, 5));
        m.put("topProducts", top.stream().map(row -> java.util.Map.<String, Object>of(
                "name", row[0], "quantity", row[1], "revenue", row[2])).toList());
        return m;
    }

    // ---- Enquiries ----
    @GetMapping("/enquiries")
    public PageDto<com.kreya.model.entity.Enquiry> enquiries(@RequestParam(defaultValue = "0") int page,
                                                            @RequestParam(defaultValue = "20") int size) {
        return PageDto.from(enquiryService.adminList(page, size));
    }

    @PatchMapping("/enquiries/{id}/resolved")
    public com.kreya.model.entity.Enquiry resolveEnquiry(@PathVariable Long id,
                                                         @RequestParam boolean resolved) {
        return enquiryService.setResolved(id, resolved);
    }
}
