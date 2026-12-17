package com.aurum.store.service;

import com.aurum.store.dto.ProductReviewRequest;
import com.aurum.store.dto.ProductReviewResponse;
import com.aurum.store.entity.Product;
import com.aurum.store.entity.ProductReview;
import com.aurum.store.entity.User;
import com.aurum.store.exception.ConflictException;
import com.aurum.store.exception.ResourceNotFoundException;
import com.aurum.store.repository.ProductRepository;
import com.aurum.store.repository.ProductReviewRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProductReviewService {
	private final ProductReviewRepository reviews;
	private final ProductRepository products;
	private final AuthService authService;

	@Transactional(readOnly = true)
	public List<ProductReviewResponse> list(Long productId) {
		return reviews.findByProductIdAndApprovedTrueOrderByCreatedAtDesc(productId).stream()
			.map(ProductReviewResponse::from).toList();
	}

	@Transactional
	public ProductReviewResponse create(String email, Long productId, ProductReviewRequest request) {
		User user = authService.findByEmail(email);
		Product product = products.findById(productId)
			.orElseThrow(() -> new ResourceNotFoundException("Product not found"));
		if (reviews.findByUserIdAndProductId(user.getId(), productId).isPresent()) {
			throw new ConflictException("You have already reviewed this product");
		}
		ProductReview review = reviews.save(ProductReview.builder()
			.user(user).product(product).rating(request.rating()).comment(request.comment().trim()).approved(false).build());
		return ProductReviewResponse.from(review);
	}
}
