package com.aurum.store.dto;

public record CheckoutResponse(
	OrderResponse order,
	String razorpayOrderId,
	long amountPaise,
	String currency,
	String razorpayKeyId
) {}
