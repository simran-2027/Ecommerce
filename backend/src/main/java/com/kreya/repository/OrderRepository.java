package com.kreya.repository;

import com.kreya.model.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);
    Page<Order> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    Optional<Order> findByOrderNumber(String orderNumber);
    Page<Order> findAllByOrderByCreatedAtDesc(Pageable pageable);
    Page<Order> findByStatusOrderByCreatedAtDesc(Order.OrderStatus status, Pageable pageable);
    long countByStatus(Order.OrderStatus status);

    @org.springframework.data.jpa.repository.Query(
        "SELECT COALESCE(SUM(o.total), 0) FROM Order o WHERE o.status IN :statuses")
    java.math.BigDecimal revenueByStatuses(
        @org.springframework.data.repository.query.Param("statuses") List<Order.OrderStatus> statuses);
}
