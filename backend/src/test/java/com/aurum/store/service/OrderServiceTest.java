package com.aurum.store.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.aurum.store.dto.CheckoutRequest;
import com.aurum.store.dto.CheckoutResponse;
import com.aurum.store.dto.OrderResponse;
import com.aurum.store.dto.VerifyPaymentRequest;
import com.aurum.store.entity.CartItem;
import com.aurum.store.entity.Category;
import com.aurum.store.entity.Order;
import com.aurum.store.entity.OrderItem;
import com.aurum.store.entity.OrderStatus;
import com.aurum.store.entity.PaymentStatus;
import com.aurum.store.entity.Product;
import com.aurum.store.entity.Role;
import com.aurum.store.entity.User;
import com.aurum.store.exception.BadRequestException;
import com.aurum.store.repository.CartItemRepository;
import com.aurum.store.repository.OrderRepository;
import com.aurum.store.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

	@Mock
	private OrderRepository orderRepository;
	@Mock
	private CartItemRepository cartItemRepository;
	@Mock
	private ProductRepository productRepository;
	@Mock
	private AuthService authService;
	@Mock
	private RazorpayGatewayService razorpayGatewayService;

	@InjectMocks
	private OrderService orderService;

	private User sampleCustomer() {
		return User.builder().id(10L).name("Aarohi").email("customer@aurum.com").role(Role.CUSTOMER).build();
	}

	private Product sampleProduct(int stock) {
		Category gold = Category.builder().id(1L).name("Gold Ornaments").slug("gold").build();
		return Product.builder()
			.id(5L)
			.category(gold)
			.name("Kaveri Necklace")
			.price(new BigDecimal("50000.00"))
			.stock(stock)
			.active(true)
			.build();
	}

	@Test
	void checkoutComputesPaiseOnServerAndSnapshotsItems() {
		User customer = sampleCustomer();
		Product necklace = sampleProduct(4);
		CartItem item = CartItem.builder().id(1L).user(customer).product(necklace).quantity(2).build();

		when(authService.findByEmail("customer@aurum.com")).thenReturn(customer);
		when(cartItemRepository.findByUserId(10L)).thenReturn(List.of(item));
		when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
			Order saved = inv.getArgument(0);
			if (saved.getId() == null) {
				saved.setId(99L);
			}
			return saved;
		});
		when(razorpayGatewayService.createOrder(10000000L, "aurum_order_99")).thenReturn("order_rp_123");
		when(razorpayGatewayService.getKeyId()).thenReturn("rzp_test_123");

		CheckoutResponse resp = orderService.checkout(
			"customer@aurum.com",
			new CheckoutRequest("Aarohi", "9876543210", "12 MG Road", "Bengaluru", "560001")
		);

		assertEquals(10000000L, resp.amountPaise());
		assertEquals("order_rp_123", resp.razorpayOrderId());
		assertEquals(OrderStatus.PLACED, resp.order().status());
		assertEquals(PaymentStatus.PENDING, resp.order().paymentStatus());
		assertEquals("Kaveri Necklace", resp.order().items().get(0).productName());
	}

	@Test
	void verifyPaymentRejectsBadSignatureWithoutMarkingPaid() {
		User customer = sampleCustomer();
		Order order = Order.builder()
			.id(99L)
			.user(customer)
			.totalAmount(new BigDecimal("50000.00"))
			.status(OrderStatus.PLACED)
			.paymentStatus(PaymentStatus.PENDING)
			.razorpayOrderId("order_rp_123")
			.build();

		when(authService.findByEmail("customer@aurum.com")).thenReturn(customer);
		when(orderRepository.findById(99L)).thenReturn(Optional.of(order));
		when(razorpayGatewayService.verifySignature("order_rp_123", "pay_1", "bad_sig")).thenReturn(false);

		assertThrows(
			BadRequestException.class,
			() -> orderService.verifyPayment(
				"customer@aurum.com",
				new VerifyPaymentRequest(99L, "order_rp_123", "pay_1", "bad_sig")
			)
		);
		assertEquals(PaymentStatus.PENDING, order.getPaymentStatus());
		verify(cartItemRepository, never()).deleteByUserId(anyLong());
	}

	@Test
	void verifyPaymentSuccessUpdatesOrderReducesStockAndClearsCart() {
		User customer = sampleCustomer();
		Product necklace = sampleProduct(3);
		Order order = Order.builder()
			.id(99L)
			.user(customer)
			.totalAmount(new BigDecimal("100000.00"))
			.status(OrderStatus.PLACED)
			.paymentStatus(PaymentStatus.PENDING)
			.razorpayOrderId("order_rp_123")
			.build();
		order.getItems().add(OrderItem.builder()
			.order(order)
			.product(necklace)
			.productName(necklace.getName())
			.unitPrice(necklace.getPrice())
			.quantity(2)
			.build());

		when(authService.findByEmail("customer@aurum.com")).thenReturn(customer);
		when(orderRepository.findById(99L)).thenReturn(Optional.of(order));
		when(razorpayGatewayService.verifySignature("order_rp_123", "pay_1", "good_sig")).thenReturn(true);
		when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));
		when(productRepository.decrementStockIfAvailable(5L, 2)).thenAnswer(inv -> {
			necklace.setStock(necklace.getStock() - 2);
			return 1;
		});

		OrderResponse resp = orderService.verifyPayment(
			"customer@aurum.com",
			new VerifyPaymentRequest(99L, "order_rp_123", "pay_1", "good_sig")
		);

		assertEquals(PaymentStatus.PAID, resp.paymentStatus());
		assertEquals(OrderStatus.CONFIRMED, resp.status());
		assertEquals(1, necklace.getStock());
		verify(cartItemRepository).deleteByUserId(10L);
	}

	@Test
	void adminCannotCancelShippedOrder() {
		User customer = sampleCustomer();
		Order order = Order.builder()
			.id(12L)
			.user(customer)
			.status(OrderStatus.SHIPPED)
			.paymentStatus(PaymentStatus.PAID)
			.build();
		when(orderRepository.findById(12L)).thenReturn(Optional.of(order));

		assertThrows(
			BadRequestException.class,
			() -> orderService.updateOrderStatus(12L, OrderStatus.CANCELLED)
		);
	}
}
