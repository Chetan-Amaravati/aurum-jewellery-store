package com.aurum.store.dto;

import com.aurum.store.entity.Product;
import com.aurum.store.entity.ProductImage;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record ProductResponse(
	Long id,
	Long categoryId,
	String categoryName,
	String categorySlug,
	String name,
	String description,
	BigDecimal price,
	Integer stock,
	BigDecimal weightGrams,
	String purity,
	Boolean active,
	List<String> images,
	Instant createdAt
) {
	public static ProductResponse from(Product product) {
		List<String> imageUrls = product.getImages().stream()
			.map(ProductImage::getImageUrl)
			.toList();
		return new ProductResponse(
			product.getId(),
			product.getCategory().getId(),
			product.getCategory().getName(),
			product.getCategory().getSlug(),
			product.getName(),
			product.getDescription(),
			product.getPrice(),
			product.getStock(),
			product.getWeightGrams(),
			product.getPurity(),
			product.getActive(),
			imageUrls,
			product.getCreatedAt()
		);
	}
}

