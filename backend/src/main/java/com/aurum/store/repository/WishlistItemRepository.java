package com.aurum.store.repository;

import com.aurum.store.entity.WishlistItem;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WishlistItemRepository extends JpaRepository<WishlistItem, Long> {
	List<WishlistItem> findByUserId(Long userId);
	Optional<WishlistItem> findByUserIdAndProductId(Long userId, Long productId);
	boolean existsByUserIdAndProductId(Long userId, Long productId);
}

