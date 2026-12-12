package com.aurum.store.dto;

import com.aurum.store.entity.OrderStatus;
import jakarta.validation.constraints.NotNull;

public record OrderStatusUpdateRequest(
	@NotNull(message = "Order status is required")
	OrderStatus status
) {}
