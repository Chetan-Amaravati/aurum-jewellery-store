package com.aurum.store.repository;

import com.aurum.store.entity.Order;
import com.aurum.store.entity.OrderStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface OrderRepository extends JpaRepository<Order, Long> {
	List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);
	List<Order> findByStatusOrderByCreatedAtDesc(OrderStatus status);
	List<Order> findAllByOrderByCreatedAtDesc();
	Page<Order> findAllByOrderByCreatedAtDesc(Pageable pageable);
	Page<Order> findByStatusOrderByCreatedAtDesc(OrderStatus status, Pageable pageable);
}

