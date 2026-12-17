package com.aurum.store.dto;

import com.aurum.store.entity.ProductReview;
import java.time.Instant;

public record ProductReviewResponse(
	Long id,
	String customerName,
	int rating,
	String comment,
	boolean approved,
	Instant createdAt
) {
	public static ProductReviewResponse from(ProductReview review) {
		return new ProductReviewResponse(review.getId(), review.getUser().getName(), review.getRating(),
			review.getComment(), review.isApproved(), review.getCreatedAt());
	}
}
