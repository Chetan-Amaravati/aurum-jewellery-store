package com.aurum.store.dto;

import com.aurum.store.entity.SavedAddress;

public record SavedAddressResponse(
	Long id,
	String label,
	String recipientName,
	String phone,
	String addressLine,
	String city,
	String state,
	String pincode,
	boolean defaultAddress
) {
	public static SavedAddressResponse from(SavedAddress address) {
		return new SavedAddressResponse(
			address.getId(),
			address.getLabel(),
			address.getRecipientName(),
			address.getPhone(),
			address.getAddressLine(),
			address.getCity(),
			address.getState(),
			address.getPincode(),
			address.isDefaultAddress()
		);
	}
}
