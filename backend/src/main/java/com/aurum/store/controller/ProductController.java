package com.aurum.store.controller;

import com.aurum.store.dto.PagedResponse;
import com.aurum.store.dto.ProductResponse;
import com.aurum.store.service.ProductService;
import java.math.BigDecimal;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

	private final ProductService productService;

	@GetMapping
	public PagedResponse<ProductResponse> list(
		@RequestParam(required = false) String category,
		@RequestParam(required = false) String search,
		@RequestParam(required = false) BigDecimal minPrice,
		@RequestParam(required = false) BigDecimal maxPrice,
		@RequestParam(defaultValue = "newest") String sort,
		@RequestParam(defaultValue = "0") int page,
		@RequestParam(defaultValue = "12") int size
	) {
		return productService.listPublicProducts(category, search, minPrice, maxPrice, sort, page, size);
	}

	@GetMapping("/{id}")
	public ProductResponse detail(@PathVariable Long id) {
		return productService.getPublicProduct(id);
	}
}

