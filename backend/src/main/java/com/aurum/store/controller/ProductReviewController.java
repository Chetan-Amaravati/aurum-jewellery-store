package com.aurum.store.controller;

import com.aurum.store.dto.ProductReviewRequest;
import com.aurum.store.dto.ProductReviewResponse;
import com.aurum.store.service.ProductReviewService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/products/{productId}/reviews")
@RequiredArgsConstructor
public class ProductReviewController {
	private final ProductReviewService service;

	@GetMapping
	public List<ProductReviewResponse> list(@PathVariable Long productId) {
		return service.list(productId);
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public ProductReviewResponse create(
		@PathVariable Long productId,
		Authentication authentication,
		@Valid @RequestBody ProductReviewRequest request
	) {
		return service.create(authentication.getName(), productId, request);
	}
}
