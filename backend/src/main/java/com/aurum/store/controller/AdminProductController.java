package com.aurum.store.controller;

import com.aurum.store.dto.PagedResponse;
import com.aurum.store.dto.ProductRequest;
import com.aurum.store.dto.ProductResponse;
import com.aurum.store.service.ProductService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/admin/products")
@RequiredArgsConstructor
public class AdminProductController {

	private final ProductService productService;

	@GetMapping
	public PagedResponse<ProductResponse> list(
		@RequestParam(required = false) String category,
		@RequestParam(required = false) String search,
		@RequestParam(defaultValue = "newest") String sort,
		@RequestParam(defaultValue = "0") int page,
		@RequestParam(defaultValue = "20") int size,
		@RequestParam(defaultValue = "false") boolean includeInactive
	) {
		return productService.listAdminProducts(category, search, sort, page, size, includeInactive);
	}

	@PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	@ResponseStatus(HttpStatus.CREATED)
	public ProductResponse create(
		@Valid @ModelAttribute ProductRequest request,
		@RequestParam(value = "images", required = false) List<MultipartFile> images
	) {
		return productService.create(request, images);
	}

	@PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ProductResponse update(
		@PathVariable Long id,
		@Valid @ModelAttribute ProductRequest request,
		@RequestParam(value = "images", required = false) List<MultipartFile> images
	) {
		return productService.update(id, request, images);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable Long id) {
		productService.softDelete(id);
	}
}

