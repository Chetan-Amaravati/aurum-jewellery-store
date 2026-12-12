package com.aurum.store.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record CustomerSummaryResponse(
	Long id,
	String name,
	String email,
	String phone,
	Instant createdAt,
	long orderCount,
	BigDecimal totalSpent
) {}
