package com.aurum.store.service;

import com.aurum.store.dto.SavedAddressRequest;
import com.aurum.store.dto.SavedAddressResponse;
import com.aurum.store.entity.SavedAddress;
import com.aurum.store.entity.User;
import com.aurum.store.exception.ResourceNotFoundException;
import com.aurum.store.repository.SavedAddressRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SavedAddressService {
	private final SavedAddressRepository repository;
	private final AuthService authService;

	@Transactional(readOnly = true)
	public List<SavedAddressResponse> list(String email) {
		User user = authService.findByEmail(email);
		return repository.findByUserIdOrderByDefaultAddressDescIdAsc(user.getId()).stream()
			.map(SavedAddressResponse::from).toList();
	}

	@Transactional
	public SavedAddressResponse create(String email, SavedAddressRequest request) {
		User user = authService.findByEmail(email);
		if (request.defaultAddress()) repository.clearDefaults(user.getId());
		SavedAddress address = repository.save(SavedAddress.builder()
			.user(user).label(request.label().trim()).recipientName(request.recipientName().trim())
			.phone(request.phone().trim()).addressLine(request.addressLine().trim()).city(request.city().trim())
			.state(request.state().trim()).pincode(request.pincode().trim())
			.defaultAddress(request.defaultAddress()).build());
		return SavedAddressResponse.from(address);
	}

	@Transactional
	public void delete(String email, Long id) {
		User user = authService.findByEmail(email);
		SavedAddress address = repository.findByIdAndUserId(id, user.getId())
			.orElseThrow(() -> new ResourceNotFoundException("Saved address not found"));
		repository.delete(address);
	}

	@Transactional
	public SavedAddressResponse setDefault(String email, Long id) {
		User user = authService.findByEmail(email);
		SavedAddress address = repository.findByIdAndUserId(id, user.getId())
			.orElseThrow(() -> new ResourceNotFoundException("Saved address not found"));
		repository.clearDefaults(user.getId());
		address.setDefaultAddress(true);
		return SavedAddressResponse.from(repository.save(address));
	}
}
