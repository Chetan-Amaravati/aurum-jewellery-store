package com.aurum.store.service;

import com.aurum.store.dto.CartItemResponse;
import com.aurum.store.dto.CartRequest;
import com.aurum.store.dto.CartResponse;
import com.aurum.store.entity.CartItem;
import com.aurum.store.entity.Product;
import com.aurum.store.entity.User;
import com.aurum.store.exception.BadRequestException;
import com.aurum.store.exception.ResourceNotFoundException;
import com.aurum.store.repository.CartItemRepository;
import com.aurum.store.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Manages the authenticated customer's shopping cart with stock and ownership checks.
 */
@Service
@RequiredArgsConstructor
public class CartService {

	private final CartItemRepository cartItemRepository;
	private final ProductRepository productRepository;
	private final AuthService authService;

	@Transactional(readOnly = true)
	public CartResponse getMyCart(String userEmail) {
		User customer = authService.findByEmail(userEmail);
		return buildCartSummary(customer.getId());
	}

	@Transactional
	public CartResponse addItem(String userEmail, CartRequest request) {
		User customer = authService.findByEmail(userEmail);
		Product jewellery = productRepository.findById(request.productId())
			.filter(p -> Boolean.TRUE.equals(p.getActive()))
			.orElseThrow(() -> new ResourceNotFoundException("Product not found"));

		CartItem existing = cartItemRepository.findByUserIdAndProductId(customer.getId(), jewellery.getId())
			.orElse(null);

		int desiredQty = (existing != null ? existing.getQuantity() : 0) + request.quantity();
		ensureStockAvailable(jewellery, desiredQty);

		if (existing != null) {
			existing.setQuantity(desiredQty);
			cartItemRepository.save(existing);
		} else {
			cartItemRepository.save(CartItem.builder()
				.user(customer)
				.product(jewellery)
				.quantity(desiredQty)
				.build());
		}
		return buildCartSummary(customer.getId());
	}

	@Transactional
	public CartResponse updateQuantity(String userEmail, Long itemId, int quantity) {
		User customer = authService.findByEmail(userEmail);
		CartItem lineItem = cartItemRepository.findById(itemId)
			.orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));

		if (!lineItem.getUser().getId().equals(customer.getId())) {
			throw new AccessDeniedException("You cannot modify another customer's cart");
		}

		ensureStockAvailable(lineItem.getProduct(), quantity);
		lineItem.setQuantity(quantity);
		cartItemRepository.save(lineItem);
		return buildCartSummary(customer.getId());
	}

	@Transactional
	public CartResponse removeItem(String userEmail, Long itemId) {
		User customer = authService.findByEmail(userEmail);
		CartItem lineItem = cartItemRepository.findById(itemId)
			.orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));

		if (!lineItem.getUser().getId().equals(customer.getId())) {
			throw new AccessDeniedException("You cannot remove another customer's cart item");
		}

		cartItemRepository.delete(lineItem);
		return buildCartSummary(customer.getId());
	}

	@Transactional
	public void clearCart(String userEmail) {
		User customer = authService.findByEmail(userEmail);
		cartItemRepository.deleteByUserId(customer.getId());
	}

	private void ensureStockAvailable(Product jewellery, int desiredQty) {
		if (!Boolean.TRUE.equals(jewellery.getActive())) {
			throw new BadRequestException("This ornament is no longer available");
		}
		if (jewellery.getStock() <= 0) {
			throw new BadRequestException(jewellery.getName() + " is currently out of stock");
		}
		if (desiredQty > jewellery.getStock()) {
			throw new BadRequestException("Only " + jewellery.getStock() + " piece(s) left in stock");
		}
	}

	private CartResponse buildCartSummary(Long userId) {
		List<CartItemResponse> rows = cartItemRepository.findByUserId(userId).stream()
			.map(CartItemResponse::from)
			.toList();
		int totalItems = rows.stream().mapToInt(CartItemResponse::quantity).sum();
		BigDecimal totalAmount = rows.stream()
			.map(CartItemResponse::lineTotal)
			.reduce(BigDecimal.ZERO, BigDecimal::add);
		return new CartResponse(rows, totalItems, totalAmount);
	}
}

