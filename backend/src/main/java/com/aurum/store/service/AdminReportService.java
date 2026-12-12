package com.aurum.store.service;

import com.aurum.store.dto.AdminSummaryResponse;
import com.aurum.store.dto.CategorySalesResponse;
import com.aurum.store.dto.CustomerSummaryResponse;
import com.aurum.store.dto.OrderResponse;
import com.aurum.store.entity.Order;
import com.aurum.store.entity.OrderItem;
import com.aurum.store.entity.OrderStatus;
import com.aurum.store.entity.PaymentStatus;
import com.aurum.store.entity.Role;
import com.aurum.store.entity.User;
import com.aurum.store.repository.OrderRepository;
import com.aurum.store.repository.ProductRepository;
import com.aurum.store.repository.UserRepository;
import java.math.BigDecimal;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Computes customer directory details and sales report summaries for the admin dashboard.
 */
@Service
@RequiredArgsConstructor
public class AdminReportService {

	private static final int LOW_STOCK_THRESHOLD = 5;

	private final UserRepository userRepository;
	private final OrderRepository orderRepository;
	private final ProductRepository productRepository;

	@Transactional(readOnly = true)
	public List<CustomerSummaryResponse> listCustomers() {
		List<User> customers = userRepository.findByRole(Role.CUSTOMER);
		List<Order> allOrders = orderRepository.findAllByOrderByCreatedAtDesc();

		Map<Long, List<Order>> ordersByCustomer = new LinkedHashMap<>();
		for (Order order : allOrders) {
			ordersByCustomer
				.computeIfAbsent(order.getUser().getId(), ignored -> new java.util.ArrayList<>())
				.add(order);
		}

		return customers.stream()
			.sorted(Comparator.comparing(User::getCreatedAt).reversed())
			.map(customer -> {
				List<Order> customerOrders = ordersByCustomer.getOrDefault(customer.getId(), List.of());
				BigDecimal totalSpent = customerOrders.stream()
					.filter(o -> o.getPaymentStatus() == PaymentStatus.PAID && o.getStatus() != OrderStatus.CANCELLED)
					.map(Order::getTotalAmount)
					.reduce(BigDecimal.ZERO, BigDecimal::add);
				return new CustomerSummaryResponse(
					customer.getId(),
					customer.getName(),
					customer.getEmail(),
					customer.getPhone(),
					customer.getCreatedAt(),
					customerOrders.size(),
					totalSpent
				);
			})
			.toList();
	}

	@Transactional(readOnly = true)
	public AdminSummaryResponse getSalesSummary() {
		List<Order> allOrders = orderRepository.findAllByOrderByCreatedAtDesc();

		List<Order> paidNonCancelled = allOrders.stream()
			.filter(o -> o.getPaymentStatus() == PaymentStatus.PAID && o.getStatus() != OrderStatus.CANCELLED)
			.toList();

		BigDecimal totalRevenue = paidNonCancelled.stream()
			.map(Order::getTotalAmount)
			.reduce(BigDecimal.ZERO, BigDecimal::add);

		long pendingOrders = allOrders.stream()
			.filter(o -> o.getStatus() == OrderStatus.PLACED || o.getStatus() == OrderStatus.CONFIRMED)
			.count();

		Map<String, CategoryAccumulator> categoryTotals = new LinkedHashMap<>();
		for (Order order : paidNonCancelled) {
			for (OrderItem item : order.getItems()) {
				String catName = item.getProduct().getCategory().getName();
				String catSlug = item.getProduct().getCategory().getSlug();
				BigDecimal lineTotal = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
				CategoryAccumulator acc = categoryTotals.computeIfAbsent(
					catSlug,
					ignored -> new CategoryAccumulator(catName, catSlug)
				);
				acc.unitsSold += item.getQuantity();
				acc.revenue = acc.revenue.add(lineTotal);
			}
		}

		List<CategorySalesResponse> salesByCategory = categoryTotals.values().stream()
			.map(acc -> new CategorySalesResponse(acc.name, acc.slug, acc.unitsSold, acc.revenue))
			.toList();

		List<OrderResponse> recentOrders = allOrders.stream()
			.limit(8)
			.map(OrderResponse::from)
			.toList();

		return new AdminSummaryResponse(
			totalRevenue,
			allOrders.size(),
			paidNonCancelled.size(),
			pendingOrders,
			userRepository.findByRole(Role.CUSTOMER).size(),
			productRepository.countByActiveTrue(),
			productRepository.countByActiveTrueAndStockLessThanEqual(LOW_STOCK_THRESHOLD),
			salesByCategory,
			recentOrders
		);
	}

	private static class CategoryAccumulator {
		private final String name;
		private final String slug;
		private long unitsSold = 0;
		private BigDecimal revenue = BigDecimal.ZERO;

		private CategoryAccumulator(String name, String slug) {
			this.name = name;
			this.slug = slug;
		}
	}
}
