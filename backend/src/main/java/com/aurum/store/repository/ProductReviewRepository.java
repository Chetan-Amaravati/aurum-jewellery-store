package com.aurum.store.repository;

import com.aurum.store.entity.ProductReview;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductReviewRepository extends JpaRepository<ProductReview, Long> {
	List<ProductReview> findByProductIdAndApprovedTrueOrderByCreatedAtDesc(Long productId);
	Optional<ProductReview> findByUserIdAndProductId(Long userId, Long productId);
}
