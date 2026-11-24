package com.kreya.repository;

import com.kreya.model.entity.OrderItem;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    @Query("SELECT i.product.name AS name, SUM(i.quantity) AS qty, SUM(i.quantity * i.unitPrice) AS revenue " +
           "FROM OrderItem i GROUP BY i.product.name ORDER BY qty DESC")
    List<Object[]> topProducts(Pageable pageable);
}
