package com.kreya.controller;

import com.kreya.model.dto.OrderRequest;
import com.kreya.model.dto.PageDto;
import com.kreya.model.dto.PaymentVerifyRequest;
import com.kreya.model.entity.Order;
import com.kreya.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class OrderController {
    private final OrderService orderService;

    @PostMapping("/orders")
    public Order create(@Valid @RequestBody OrderRequest req) {
        return orderService.createOrder(req);
    }

    @GetMapping("/orders")
    public PageDto<Order> myOrders(@RequestParam(defaultValue = "0") int page,
                                   @RequestParam(defaultValue = "10") int size) {
        return PageDto.from(orderService.myOrders(page, size));
    }

    @GetMapping("/orders/{id}")
    public Order get(@PathVariable Long id) {
        return orderService.getById(id);
    }

    @GetMapping("/orders/by-number/{orderNumber}")
    public Order byNumber(@PathVariable String orderNumber) {
        return orderService.getByNumber(orderNumber);
    }

    /** Public order tracking — requires order number + account email. */
    @GetMapping("/orders/track")
    public Order track(@RequestParam String orderNumber, @RequestParam String email) {
        Order order = orderService.getByNumber(orderNumber);
        if (!order.getUser().getEmail().equalsIgnoreCase(email)) {
            throw new com.kreya.exception.ResourceNotFoundException("Order not found");
        }
        return order;
    }

    @PostMapping("/payments/verify")
    public Order verify(@Valid @RequestBody PaymentVerifyRequest req) {
        return orderService.verifyPayment(req);
    }
}
