package com.aurum.store.service;

import com.aurum.store.dto.ProductResponse;
import com.aurum.store.entity.Product;
import com.aurum.store.entity.User;
import com.aurum.store.entity.WishlistItem;
import com.aurum.store.exception.ResourceNotFoundException;
import com.aurum.store.repository.ProductRepository;
import com.aurum.store.repository.WishlistItemRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Manages saved favourite jewellery pieces for the authenticated customer.
 */
@Service
@RequiredArgsConstructor
public class WishlistService {

	private final WishlistItemRepository wishlistItemRepository;
	private final ProductRepository productRepository;
	private final AuthService authService;

	@Transactional(readOnly = true)
	public List<ProductResponse> getWishlist(String userEmail) {
		User customer = authService.findByEmail(userEmail);
		return wishlistItemRepository.findByUserId(customer.getId()).stream()
			.map(WishlistItem::getProduct)
			.filter(p -> Boolean.TRUE.equals(p.getActive()))
			.map(ProductResponse::from)
			.toList();
	}

	@Transactional
	public List<ProductResponse> addProduct(String userEmail, Long productId) {
		User customer = authService.findByEmail(userEmail);
		Product jewellery = productRepository.findById(productId)
			.filter(p -> Boolean.TRUE.equals(p.getActive()))
			.orElseThrow(() -> new ResourceNotFoundException("Product not found"));

		if (!wishlistItemRepository.existsByUserIdAndProductId(customer.getId(), jewellery.getId())) {
			wishlistItemRepository.save(WishlistItem.builder()
				.user(customer)
				.product(jewellery)
				.build());
		}
		return getWishlist(userEmail);
	}

	@Transactional
	public List<ProductResponse> removeProduct(String userEmail, Long productId) {
		User customer = authService.findByEmail(userEmail);
		wishlistItemRepository.findByUserIdAndProductId(customer.getId(), productId)
			.ifPresent(wishlistItemRepository::delete);
		return getWishlist(userEmail);
	}
}

