package com.aurum.store.dto;

import com.aurum.store.entity.Order;
import com.aurum.store.entity.OrderStatus;
import com.aurum.store.entity.PaymentStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderResponse(
	Long id,
	Long customerId,
	String customerName,
	String customerEmail,
	BigDecimal totalAmount,
	OrderStatus status,
	PaymentStatus paymentStatus,
	String razorpayOrderId,
	String razorpayPaymentId,
	String shipName,
	String shipPhone,
	String shipAddress,
	String shipCity,
	String shipPincode,
	Instant createdAt,
	List<OrderItemResponse> items
) {
	public static OrderResponse from(Order order) {
		List<OrderItemResponse> itemRows = order.getItems().stream()
			.map(OrderItemResponse::from)
			.toList();
		return new OrderResponse(
			order.getId(),
			order.getUser().getId(),
			order.getUser().getName(),
			order.getUser().getEmail(),
			order.getTotalAmount(),
			order.getStatus(),
			order.getPaymentStatus(),
			order.getRazorpayOrderId(),
			order.getRazorpayPaymentId(),
			order.getShipName(),
			order.getShipPhone(),
			order.getShipAddress(),
			order.getShipCity(),
			order.getShipPincode(),
			order.getCreatedAt(),
			itemRows
		);
	}
}
