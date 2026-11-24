package com.kreya.service;

import com.kreya.exception.ResourceNotFoundException;
import com.kreya.model.entity.Order;
import com.kreya.model.entity.User;
import com.kreya.repository.OrderRepository;
import com.kreya.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    @Transactional(readOnly = true)
    public Page<User> listUsers(int page, int size) {
        return userRepository.findAll(PageRequest.of(page, size, Sort.by("id").descending()));
    }

    @Transactional
    public void setUserEnabled(Long id, boolean enabled) {
        User u = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        u.setEnabled(enabled);
        userRepository.save(u);
    }

    @Transactional(readOnly = true)
    public Page<Order> listOrders(Order.OrderStatus status, int page, int size) {
        PageRequest pr = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return status == null ? orderRepository.findAllByOrderByCreatedAtDesc(pr)
                : orderRepository.findByStatusOrderByCreatedAtDesc(status, pr);
    }

    @Transactional
    public Order updateOrderStatus(Long id, Order.OrderStatus status) {
        Order o = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        o.setStatus(status);
        o.setUpdatedAt(java.time.Instant.now());
        return orderRepository.save(o);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> stats() {
        Map<String, Object> m = new HashMap<>();
        m.put("totalUsers", userRepository.count());
        m.put("totalOrders", orderRepository.count());
        for (Order.OrderStatus s : Order.OrderStatus.values()) {
            m.put("orders_" + s.name().toLowerCase(), orderRepository.countByStatus(s));
        }
        return m;
    }
}
