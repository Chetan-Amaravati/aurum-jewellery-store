package com.aurum.store.controller;

import com.aurum.store.dto.ProductResponse;
import com.aurum.store.service.WishlistService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Exposes wishlist endpoints for the currently authenticated customer.
 */
@RestController
@RequestMapping("/api/wishlist")
@RequiredArgsConstructor
public class WishlistController {

	private final WishlistService wishlistService;

	@GetMapping
	public List<ProductResponse> getWishlist(Authentication authentication) {
		return wishlistService.getWishlist(authentication.getName());
	}

	@PostMapping("/{productId}")
	@ResponseStatus(HttpStatus.CREATED)
	public List<ProductResponse> addToWishlist(Authentication authentication, @PathVariable Long productId) {
		return wishlistService.addProduct(authentication.getName(), productId);
	}

	@DeleteMapping("/{productId}")
	public List<ProductResponse> removeFromWishlist(Authentication authentication, @PathVariable Long productId) {
		return wishlistService.removeProduct(authentication.getName(), productId);
	}
}
