package com.aurum.store.dto;

import java.math.BigDecimal;
import java.util.List;

public record AdminSummaryResponse(
	BigDecimal totalRevenue,
	long totalOrders,
	long paidOrders,
	long pendingOrders,
	long totalCustomers,
	long activeProducts,
	long lowStockProducts,
	List<CategorySalesResponse> salesByCategory,
	List<OrderResponse> recentOrders
) {}
