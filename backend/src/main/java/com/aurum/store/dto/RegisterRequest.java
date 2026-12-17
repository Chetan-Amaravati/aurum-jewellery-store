package com.aurum.store.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
	@NotBlank(message = "Name is required")
	@Size(max = 100, message = "Name must be at most 100 characters")
	String name,

	@NotBlank(message = "Email is required")
	@Email(message = "Please enter a valid email address")
	String email,

	@NotBlank(message = "Password is required")
	@Size(min = 10, max = 100, message = "Password must be at least 10 characters")
	String password,

	@Size(max = 20, message = "Phone must be at most 20 characters")
	String phone
) {}

