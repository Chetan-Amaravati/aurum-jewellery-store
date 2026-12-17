package com.aurum.store.controller;

import com.aurum.store.dto.OrderResponse;
import com.aurum.store.dto.OrderStatusUpdateRequest;
import com.aurum.store.dto.PagedResponse;
import com.aurum.store.entity.OrderStatus;
import com.aurum.store.service.OrderService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

/**
 * Allows admins to inspect all customer orders and update fulfilment statuses.
 */
@RestController
@RequestMapping("/api/admin/orders")
@RequiredArgsConstructor
public class AdminOrderController {

	private final OrderService orderService;

	@GetMapping
	public List<OrderResponse> listOrders(@RequestParam(required = false) OrderStatus status) {
		return orderService.listAllOrders(status);
	}

	@GetMapping(params = "paged=true")
	public PagedResponse<OrderResponse> listOrdersPaged(
		@RequestParam(required = false) OrderStatus status,
		@RequestParam(defaultValue = "0") int page,
		@RequestParam(defaultValue = "20") int size
	) {
		return PagedResponse.from(orderService.listAllOrdersPaged(
			status,
			PageRequest.of(page, Math.min(size, 100), Sort.by(Sort.Direction.DESC, "createdAt"))
		));
	}

	@GetMapping("/{id}")
	public OrderResponse getOrder(@PathVariable Long id) {
		return orderService.getAdminOrderById(id);
	}

	@PutMapping("/{id}/status")
	public OrderResponse updateStatus(@PathVariable Long id, @Valid @RequestBody OrderStatusUpdateRequest request) {
		return orderService.updateOrderStatus(id, request.status());
	}
}
