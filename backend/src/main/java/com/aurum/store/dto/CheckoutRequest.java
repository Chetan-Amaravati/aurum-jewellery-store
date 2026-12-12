package com.aurum.store.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CheckoutRequest(
	@NotBlank(message = "Recipient name is required")
	@Size(max = 120, message = "Name must be at most 120 characters")
	String shipName,

	@NotBlank(message = "Phone number is required")
	@Pattern(regexp = "^[0-9+\\-\\s]{10,15}$", message = "Enter a valid phone number")
	String shipPhone,

	@NotBlank(message = "Shipping address is required")
	@Size(max = 500, message = "Address must be at most 500 characters")
	String shipAddress,

	@NotBlank(message = "City is required")
	@Size(max = 100, message = "City must be at most 100 characters")
	String shipCity,

	@NotBlank(message = "Pincode is required")
	@Pattern(regexp = "^[0-9]{6}$", message = "Pincode must be a 6-digit number")
	String shipPincode
) {}
