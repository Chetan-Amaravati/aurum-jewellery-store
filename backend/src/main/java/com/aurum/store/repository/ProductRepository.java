package com.aurum.store.repository;

import com.aurum.store.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {
	long countByCategoryId(Long categoryId);
	long countByActiveTrue();
	long countByActiveTrueAndStockLessThanEqual(int stockThreshold);
}

