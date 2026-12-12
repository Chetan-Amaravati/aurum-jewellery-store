package com.aurum.store.controller;

import com.aurum.store.dto.CheckoutRequest;
import com.aurum.store.dto.CheckoutResponse;
import com.aurum.store.dto.OrderResponse;
import com.aurum.store.dto.VerifyPaymentRequest;
import com.aurum.store.service.OrderService;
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

/**
 * Exposes checkout, Razorpay payment verification, and order history endpoints for customers.
 */
@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

	private final OrderService orderService;

	@PostMapping("/checkout")
	@ResponseStatus(HttpStatus.CREATED)
	public CheckoutResponse checkout(Authentication authentication, @Valid @RequestBody CheckoutRequest request) {
		return orderService.checkout(authentication.getName(), request);
	}

	@PostMapping("/verify-payment")
	public OrderResponse verifyPayment(
		Authentication authentication,
		@Valid @RequestBody VerifyPaymentRequest request
	) {
		return orderService.verifyPayment(authentication.getName(), request);
	}

	@PostMapping("/{id}/payment-failed")
	public OrderResponse markPaymentFailed(Authentication authentication, @PathVariable Long id) {
		return orderService.markPaymentFailed(authentication.getName(), id);
	}

	@GetMapping
	public List<OrderResponse> myOrders(Authentication authentication) {
		return orderService.getMyOrders(authentication.getName());
	}

	@GetMapping("/{id}")
	public OrderResponse myOrderById(Authentication authentication, @PathVariable Long id) {
		return orderService.getMyOrderById(authentication.getName(), id);
	}
}
