package com.aurum.store.controller;

import com.aurum.store.dto.CartRequest;
import com.aurum.store.dto.CartResponse;
import com.aurum.store.dto.UpdateCartItemRequest;
import com.aurum.store.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Exposes shopping cart endpoints for the currently authenticated customer.
 */
@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

	private final CartService cartService;

	@GetMapping
	public CartResponse getCart(Authentication authentication) {
		return cartService.getMyCart(authentication.getName());
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public CartResponse addToCart(Authentication authentication, @Valid @RequestBody CartRequest request) {
		return cartService.addItem(authentication.getName(), request);
	}

	@PutMapping("/{itemId}")
	public CartResponse updateCartItem(
		Authentication authentication,
		@PathVariable Long itemId,
		@Valid @RequestBody UpdateCartItemRequest request
	) {
		return cartService.updateQuantity(authentication.getName(), itemId, request.quantity());
	}

	@DeleteMapping("/{itemId}")
	public CartResponse removeCartItem(Authentication authentication, @PathVariable Long itemId) {
		return cartService.removeItem(authentication.getName(), itemId);
	}

	@DeleteMapping
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void clearCart(Authentication authentication) {
		cartService.clearCart(authentication.getName());
	}
}
