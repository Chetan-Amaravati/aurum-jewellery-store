package com.aurum.store.dto;

import java.math.BigDecimal;

public record CategorySalesResponse(
	String categoryName,
	String categorySlug,
	long unitsSold,
	BigDecimal revenue
) {}
