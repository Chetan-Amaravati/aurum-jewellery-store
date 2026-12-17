package com.aurum.store.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record SavedAddressRequest(
	@NotBlank @Size(max = 40) String label,
	@NotBlank @Size(max = 120) String recipientName,
	@NotBlank @Pattern(regexp = "^[0-9+\\-\\s]{10,15}$") String phone,
	@NotBlank @Size(max = 500) String addressLine,
	@NotBlank @Size(max = 100) String city,
	@NotBlank @Size(max = 100) String state,
	@NotBlank @Pattern(regexp = "^[0-9]{6}$") String pincode,
	boolean defaultAddress
) {}
