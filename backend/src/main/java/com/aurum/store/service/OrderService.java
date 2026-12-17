package com.aurum.store.service;

import com.aurum.store.dto.CheckoutRequest;
import com.aurum.store.dto.CheckoutResponse;
import com.aurum.store.dto.OrderResponse;
import com.aurum.store.dto.VerifyPaymentRequest;
import com.aurum.store.entity.CartItem;
import com.aurum.store.entity.Order;
import com.aurum.store.entity.OrderItem;
import com.aurum.store.entity.OrderStatus;
import com.aurum.store.entity.PaymentStatus;
import com.aurum.store.entity.Product;
import com.aurum.store.entity.User;
import com.aurum.store.exception.BadRequestException;
import com.aurum.store.exception.ResourceNotFoundException;
import com.aurum.store.repository.CartItemRepository;
import com.aurum.store.repository.OrderRepository;
import com.aurum.store.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.transaction.annotation.Transactional;

/**
 * Handles customer checkout, Razorpay payment verification, order history, and admin status updates.
 */
@Service
@RequiredArgsConstructor
public class OrderService {

	private final OrderRepository orderRepository;
	private final CartItemRepository cartItemRepository;
	private final ProductRepository productRepository;
	private final AuthService authService;
	private final RazorpayGatewayService razorpayGatewayService;

	@Transactional
	public CheckoutResponse checkout(String userEmail, CheckoutRequest request) {
		User customer = authService.findByEmail(userEmail);
		List<CartItem> cartItems = cartItemRepository.findByUserId(customer.getId());
		if (cartItems.isEmpty()) {
			throw new BadRequestException("Your cart is empty");
		}

		BigDecimal totalAmount = BigDecimal.ZERO;
		Order order = Order.builder()
			.user(customer)
			.status(OrderStatus.PLACED)
			.paymentStatus(PaymentStatus.PENDING)
			.shipName(request.shipName().trim())
			.shipPhone(request.shipPhone().trim())
			.shipAddress(request.shipAddress().trim())
			.shipCity(request.shipCity().trim())
			.shipPincode(request.shipPincode().trim())
			.totalAmount(BigDecimal.ZERO)
			.build();

		for (CartItem cartItem : cartItems) {
			Product product = cartItem.getProduct();
			if (!Boolean.TRUE.equals(product.getActive())) {
				throw new BadRequestException(product.getName() + " is no longer available");
			}
			if (product.getStock() < cartItem.getQuantity()) {
				throw new BadRequestException("Only " + product.getStock() + " piece(s) left for " + product.getName());
			}

			BigDecimal lineTotal = product.getPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity()));
			totalAmount = totalAmount.add(lineTotal);

			// Snapshot product name and price so later catalog changes do not affect past orders
			OrderItem orderItem = OrderItem.builder()
				.order(order)
				.product(product)
				.productName(product.getName())
				.unitPrice(product.getPrice())
				.quantity(cartItem.getQuantity())
				.build();
			order.getItems().add(orderItem);
		}

		order.setTotalAmount(totalAmount);
		Order savedOrder = orderRepository.save(order);

		long amountPaise = totalAmount.multiply(BigDecimal.valueOf(100)).longValueExact();
		String razorpayOrderId = razorpayGatewayService.createOrder(amountPaise, "aurum_order_" + savedOrder.getId());
		savedOrder.setRazorpayOrderId(razorpayOrderId);
		savedOrder = orderRepository.save(savedOrder);

		return new CheckoutResponse(
			OrderResponse.from(savedOrder),
			razorpayOrderId,
			amountPaise,
			"INR",
			razorpayGatewayService.getKeyId()
		);
	}

	@Transactional
	public OrderResponse verifyPayment(String userEmail, VerifyPaymentRequest request) {
		User customer = authService.findByEmail(userEmail);
		Order order = orderRepository.findById(request.orderId())
			.orElseThrow(() -> new ResourceNotFoundException("Order not found"));

		if (!order.getUser().getId().equals(customer.getId())) {
			throw new AccessDeniedException("You cannot verify payment for another customer's order");
		}

		// Ignore repeat verification calls once the order is already marked PAID
		if (order.getPaymentStatus() == PaymentStatus.PAID) {
			return OrderResponse.from(order);
		}

		if (order.getRazorpayOrderId() == null || !order.getRazorpayOrderId().equals(request.razorpayOrderId())) {
			throw new BadRequestException("Razorpay order ID does not match this order");
		}

		boolean valid = razorpayGatewayService.verifySignature(
			request.razorpayOrderId(),
			request.razorpayPaymentId(),
			request.razorpaySignature()
		);
		if (!valid) {
			throw new BadRequestException("Invalid payment signature");
		}

		order.setPaymentStatus(PaymentStatus.PAID);
		order.setStatus(OrderStatus.CONFIRMED);
		order.setRazorpayPaymentId(request.razorpayPaymentId());

		for (OrderItem item : order.getItems()) {
			int updated = productRepository.decrementStockIfAvailable(
				item.getProduct().getId(),
				item.getQuantity()
			);
			if (updated != 1) {
				throw new BadRequestException(
					"Insufficient stock for " + item.getProductName()
				);
			}
		}

		cartItemRepository.deleteByUserId(customer.getId());
		return OrderResponse.from(orderRepository.save(order));
	}

	@Transactional
	public OrderResponse markPaymentFailed(String userEmail, Long orderId) {
		User customer = authService.findByEmail(userEmail);
		Order order = orderRepository.findById(orderId)
			.orElseThrow(() -> new ResourceNotFoundException("Order not found"));

		if (!order.getUser().getId().equals(customer.getId())) {
			throw new AccessDeniedException("You cannot update another customer's order");
		}

		if (order.getPaymentStatus() == PaymentStatus.PENDING) {
			order.setPaymentStatus(PaymentStatus.FAILED);
			order = orderRepository.save(order);
		}
		return OrderResponse.from(order);
	}

	@Transactional(readOnly = true)
	public List<OrderResponse> getMyOrders(String userEmail) {
		User customer = authService.findByEmail(userEmail);
		return orderRepository.findByUserIdOrderByCreatedAtDesc(customer.getId()).stream()
			.map(OrderResponse::from)
			.toList();
	}

	@Transactional(readOnly = true)
	public OrderResponse getMyOrderById(String userEmail, Long orderId) {
		User customer = authService.findByEmail(userEmail);
		Order order = orderRepository.findById(orderId)
			.orElseThrow(() -> new ResourceNotFoundException("Order not found"));

		if (!order.getUser().getId().equals(customer.getId())) {
			throw new AccessDeniedException("You do not have permission to view this order");
		}
		return OrderResponse.from(order);
	}

	@Transactional(readOnly = true)
	public List<OrderResponse> listAllOrders(OrderStatus status) {
		List<Order> orders = status != null
			? orderRepository.findByStatusOrderByCreatedAtDesc(status)
			: orderRepository.findAllByOrderByCreatedAtDesc();
		return orders.stream().map(OrderResponse::from).toList();
	}

	@Transactional(readOnly = true)
	public Page<OrderResponse> listAllOrdersPaged(OrderStatus status, Pageable pageable) {
		Page<Order> orders = status != null
			? orderRepository.findByStatusOrderByCreatedAtDesc(status, pageable)
			: orderRepository.findAllByOrderByCreatedAtDesc(pageable);
		return orders.map(OrderResponse::from);
	}

	@Transactional(readOnly = true)
	public OrderResponse getAdminOrderById(Long orderId) {
		Order order = orderRepository.findById(orderId)
			.orElseThrow(() -> new ResourceNotFoundException("Order not found"));
		return OrderResponse.from(order);
	}

	@Transactional
	public OrderResponse updateOrderStatus(Long orderId, OrderStatus targetStatus) {
		Order order = orderRepository.findById(orderId)
			.orElseThrow(() -> new ResourceNotFoundException("Order not found"));

		OrderStatus current = order.getStatus();
		if (current == targetStatus) {
			return OrderResponse.from(order);
		}

		boolean allowed = switch (current) {
			case PLACED -> targetStatus == OrderStatus.CANCELLED;
			case CONFIRMED -> targetStatus == OrderStatus.SHIPPED || targetStatus == OrderStatus.CANCELLED;
			case SHIPPED -> targetStatus == OrderStatus.DELIVERED;
			case DELIVERED, CANCELLED -> false;
		};

		if (!allowed) {
			throw new BadRequestException("Cannot change order status from " + current + " to " + targetStatus);
		}

		// Restore stock when cancelling an order whose payment was already captured
		if (targetStatus == OrderStatus.CANCELLED && order.getPaymentStatus() == PaymentStatus.PAID) {
			for (OrderItem item : order.getItems()) {
				Product product = item.getProduct();
				product.setStock(product.getStock() + item.getQuantity());
				productRepository.save(product);
			}
		}

		order.setStatus(targetStatus);
		return OrderResponse.from(orderRepository.save(order));
	}
}
