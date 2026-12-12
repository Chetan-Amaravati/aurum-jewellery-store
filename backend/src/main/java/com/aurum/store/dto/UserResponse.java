package com.aurum.store.dto;

import com.aurum.store.entity.Role;
import com.aurum.store.entity.User;
import java.time.Instant;

public record UserResponse(
	Long id,
	String name,
	String email,
	String phone,
	Role role,
	Instant createdAt
) {
	public static UserResponse from(User user) {
		return new UserResponse(
			user.getId(),
			user.getName(),
			user.getEmail(),
			user.getPhone(),
			user.getRole(),
			user.getCreatedAt()
		);
	}
}

