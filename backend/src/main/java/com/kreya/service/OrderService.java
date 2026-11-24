package com.kreya.service;

import com.kreya.exception.BadRequestException;
import com.kreya.exception.ResourceNotFoundException;
import com.kreya.model.dto.OrderRequest;
import com.kreya.model.dto.PaymentVerifyRequest;
import com.kreya.model.entity.*;
import com.kreya.repository.*;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import lombok.RequiredArgsConstructor;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderService {
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final AddressRepository addressRepository;
    private final PaymentRepository paymentRepository;
    private final UserService userService;
    private final RazorpayClient razorpayClient;
    private final SettingService settingService;

    private Authentication auth() {
        return SecurityContextHolder.getContext().getAuthentication();
    }

    /**
     * Creates an order. For RAZORPAY also creates a Razorpay order and returns its id.
     */
    @Transactional
    public com.kreya.model.entity.Order createOrder(OrderRequest req) {
        User user = userService.currentUser(auth());
        if (req.items() == null || req.items().isEmpty()) {
            throw new BadRequestException("Order must contain at least one item");
        }

        Order.PaymentMethod method = Order.PaymentMethod.valueOf(
                req.paymentMethod() == null ? "RAZORPAY" : req.paymentMethod().toUpperCase());
        if (method == Order.PaymentMethod.COD) {
            if (!settingService.codEnabled()) {
                throw new BadRequestException("Cash on Delivery is currently unavailable");
            }
            boolean anyCodBlocked = req.items().stream().anyMatch(i ->
                    productRepository.findById(i.productId())
                            .map(p -> !p.isCodAvailable())
                            .orElse(false));
            if (anyCodBlocked) {
                throw new BadRequestException("Cash on Delivery is not available for one or more items in your cart");
            }
        }

        Address address = addressRepository.findById(req.addressId())
                .orElseThrow(() -> new ResourceNotFoundException("Address not found"));

        com.kreya.model.entity.Order order = com.kreya.model.entity.Order.builder()
                .orderNumber("KRY-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase())
                .user(user)
                .paymentMethod(method)
                .status(Order.OrderStatus.PENDING)
                .notes(req.notes())
                .shippingAddress(Order.ShippingAddress.builder()
                        .fullName(address.getFullName())
                        .phone(address.getPhone())
                        .line1(address.getLine1())
                        .line2(address.getLine2())
                        .city(address.getCity())
                        .state(address.getState())
                        .pincode(address.getPincode())
                        .build())
                .build();

        BigDecimal subtotal = BigDecimal.ZERO;
        for (OrderRequest.Item item : req.items()) {
            Product p = productRepository.findByIdAndActiveTrue(item.productId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + item.productId()));
            if (p.getStock() < item.quantity()) {
                throw new BadRequestException("Insufficient stock for " + p.getName());
            }
            order.getItems().add(OrderItem.builder()
                    .order(order).product(p).quantity(item.quantity()).unitPrice(p.getPrice()).build());
            subtotal = subtotal.add(p.getPrice().multiply(BigDecimal.valueOf(item.quantity())));
            p.setStock(p.getStock() - item.quantity());
            productRepository.save(p);
        }

        BigDecimal shipFee = subtotal.compareTo(settingService.freeShippingThreshold()) >= 0
                ? BigDecimal.ZERO : settingService.shippingFee();
        order.setSubtotal(subtotal);
        order.setShippingFee(shipFee);
        order.setTotal(subtotal.add(shipFee));
        order.setUpdatedAt(Instant.now());
        order = orderRepository.save(order);

        if (order.getPaymentMethod() == Order.PaymentMethod.RAZORPAY) {
            try {
                com.razorpay.Order rzOrder = razorpayClient.orders.create(
                        new JSONObject()
                                .put("amount", order.getTotal().multiply(BigDecimal.valueOf(100)).intValue())
                                .put("currency", "INR")
                                .put("receipt", order.getOrderNumber()));
                Payment payment = Payment.builder()
                        .order(order)
                        .razorpayOrderId((String) rzOrder.get("id"))
                        .status(Payment.PaymentStatus.CREATED)
                        .build();
                paymentRepository.save(payment);
                order.setPayment(payment);
            } catch (RazorpayException | org.json.JSONException e) {
                throw new BadRequestException("Failed to create Razorpay order: " + e.getMessage());
            }
        }
        return order;
    }

    @Transactional(readOnly = true)
    public Page<Order> myOrders(int page, int size) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(
                userService.currentUser(auth()).getId(), PageRequest.of(page, size));
    }

    @Transactional(readOnly = true)
    public Order getById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        if (!order.getUser().getId().equals(userService.currentUser(auth()).getId())) {
            throw new BadRequestException("Not your order");
        }
        return order;
    }

    @Transactional(readOnly = true)
    public Order getByNumber(String orderNumber) {
        return orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
    }

    /** Verify Razorpay payment signature and mark order confirmed. */
    @Transactional
    public Order verifyPayment(PaymentVerifyRequest req) {
        Payment payment = paymentRepository.findByRazorpayOrderId(req.razorpayOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));

        String expected = hmacSha256(req.razorpayOrderId() + "|" + req.razorpayPaymentId(), razorpayKeySecret);
        if (!expected.equals(req.razorpaySignature())) {
            payment.setStatus(Payment.PaymentStatus.FAILED);
            paymentRepository.save(payment);
            throw new BadRequestException("Invalid payment signature");
        }
        payment.setRazorpayPaymentId(req.razorpayPaymentId());
        payment.setRazorpaySignature(req.razorpaySignature());
        payment.setStatus(Payment.PaymentStatus.CAPTURED);
        paymentRepository.save(payment);

        Order order = payment.getOrder();
        order.setStatus(Order.OrderStatus.CONFIRMED);
        order.setUpdatedAt(Instant.now());
        return orderRepository.save(order);
    }

    @Value("${razorpay.key-secret}")
    private String razorpayKeySecret;

    private String hmacSha256(String data, String secret) {
        try {
            javax.crypto.Mac mac = javax.crypto.Mac.getInstance("HmacSHA256");
            mac.init(new javax.crypto.spec.SecretKeySpec(secret.getBytes(java.nio.charset.StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] hash = mac.doFinal(data.getBytes(java.nio.charset.StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : hash) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
