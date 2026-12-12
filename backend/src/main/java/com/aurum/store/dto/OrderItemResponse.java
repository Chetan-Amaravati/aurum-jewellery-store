package com.aurum.store.dto;

import com.aurum.store.entity.OrderItem;
import java.math.BigDecimal;

public record OrderItemResponse(
	Long id,
	Long productId,
	String productName,
	BigDecimal unitPrice,
	Integer quantity,
	BigDecimal lineTotal,
	String imageUrl
) {
	public static OrderItemResponse from(OrderItem item) {
		String imageUrl = item.getProduct() != null && !item.getProduct().getImages().isEmpty()
			? item.getProduct().getImages().get(0).getImageUrl()
			: null;
		BigDecimal lineTotal = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
		return new OrderItemResponse(
			item.getId(),
			item.getProduct() != null ? item.getProduct().getId() : null,
			item.getProductName(),
			item.getUnitPrice(),
			item.getQuantity(),
			lineTotal,
			imageUrl
		);
	}
}
