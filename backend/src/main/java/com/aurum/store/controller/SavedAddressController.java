package com.aurum.store.controller;

import com.aurum.store.dto.SavedAddressRequest;
import com.aurum.store.dto.SavedAddressResponse;
import com.aurum.store.service.SavedAddressService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/addresses")
@RequiredArgsConstructor
public class SavedAddressController {
	private final SavedAddressService service;

	@GetMapping
	public List<SavedAddressResponse> list(Authentication authentication) {
		return service.list(authentication.getName());
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public SavedAddressResponse create(
		Authentication authentication,
		@Valid @RequestBody SavedAddressRequest request
	) {
		return service.create(authentication.getName(), request);
	}

	@PutMapping("/{id}/default")
	public SavedAddressResponse setDefault(Authentication authentication, @PathVariable Long id) {
		return service.setDefault(authentication.getName(), id);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(Authentication authentication, @PathVariable Long id) {
		service.delete(authentication.getName(), id);
	}
}
