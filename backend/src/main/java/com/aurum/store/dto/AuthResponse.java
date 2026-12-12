package com.aurum.store.dto;

public record AuthResponse(
	String token,
	UserResponse user
) {}

