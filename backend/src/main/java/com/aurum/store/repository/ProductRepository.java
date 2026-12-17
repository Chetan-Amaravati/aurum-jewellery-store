package com.aurum.store.repository;

import com.aurum.store.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {
	long countByCategoryId(Long categoryId);
	long countByActiveTrue();
	long countByActiveTrueAndStockLessThanEqual(int stockThreshold);

	@Modifying
	@Query("""
		update Product p set p.stock = p.stock - :quantity
		where p.id = :productId and p.stock >= :quantity
		""")
	int decrementStockIfAvailable(@Param("productId") Long productId, @Param("quantity") int quantity);
}

