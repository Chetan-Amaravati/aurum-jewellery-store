package com.aurum.store.repository;

import com.aurum.store.entity.Role;
import com.aurum.store.entity.User;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
	Optional<User> findByEmail(String email);
	boolean existsByEmail(String email);
	boolean existsByRole(Role role);
	List<User> findByRole(Role role);
}

