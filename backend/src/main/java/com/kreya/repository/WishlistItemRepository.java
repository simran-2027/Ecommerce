package com.kreya.repository;

import com.kreya.model.entity.WishlistItem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface WishlistItemRepository extends JpaRepository<WishlistItem, Long> {
    List<WishlistItem> findByUserId(Long userId);
    Page<WishlistItem> findByUserId(Long userId, Pageable pageable);
    Optional<WishlistItem> findByUserIdAndProductId(Long userId, Long productId);
}
