package com.aurum.store.repository;

import com.aurum.store.entity.Order;
import com.aurum.store.entity.OrderStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<Order, Long> {
	List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);
	List<Order> findByStatusOrderByCreatedAtDesc(OrderStatus status);
	List<Order> findAllByOrderByCreatedAtDesc();
}

