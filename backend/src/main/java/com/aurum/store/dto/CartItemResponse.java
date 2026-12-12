package com.aurum.store.dto;

import com.aurum.store.entity.CartItem;
import com.aurum.store.entity.Product;
import java.math.BigDecimal;

public record CartItemResponse(
	Long id,
	Long productId,
	String productName,
	String categorySlug,
	String purity,
	BigDecimal weightGrams,
	BigDecimal unitPrice,
	Integer stock,
	Integer quantity,
	BigDecimal lineTotal,
	String imageUrl
) {
	public static CartItemResponse from(CartItem item) {
		Product p = item.getProduct();
		String firstImage = p.getImages().isEmpty() ? null : p.getImages().get(0).getImageUrl();
		BigDecimal lineTotal = p.getPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
		return new CartItemResponse(
			item.getId(),
			p.getId(),
			p.getName(),
			p.getCategory().getSlug(),
			p.getPurity(),
			p.getWeightGrams(),
			p.getPrice(),
			p.getStock(),
			item.getQuantity(),
			lineTotal,
			firstImage
		);
	}
}

