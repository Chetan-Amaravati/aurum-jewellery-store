package com.aurum.store.service;

import com.aurum.store.dto.CategoryRequest;
import com.aurum.store.dto.CategoryResponse;
import com.aurum.store.entity.Category;
import com.aurum.store.exception.ConflictException;
import com.aurum.store.exception.ResourceNotFoundException;
import com.aurum.store.repository.CategoryRepository;
import com.aurum.store.repository.ProductRepository;
import java.util.List;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CategoryService {

	private final CategoryRepository categoryRepository;
	private final ProductRepository productRepository;

	@Transactional(readOnly = true)
	public List<CategoryResponse> getAll() {
		return categoryRepository.findAll().stream()
			.map(CategoryResponse::from)
			.toList();
	}

	@Transactional
	public CategoryResponse create(CategoryRequest request) {
		String slug = normalizeSlug(request.slug());
		if (categoryRepository.existsBySlug(slug)) {
			throw new ConflictException("Category slug already exists: " + slug);
		}
		Category category = categoryRepository.save(Category.builder()
			.name(request.name().trim())
			.slug(slug)
			.description(trimOrNull(request.description()))
			.imageUrl(trimOrNull(request.imageUrl()))
			.build());
		return CategoryResponse.from(category);
	}

	@Transactional
	public CategoryResponse update(Long id, CategoryRequest request) {
		Category category = categoryRepository.findById(id)
			.orElseThrow(() -> new ResourceNotFoundException("Category not found"));
		String slug = normalizeSlug(request.slug());
		if (!category.getSlug().equals(slug) && categoryRepository.existsBySlug(slug)) {
			throw new ConflictException("Category slug already exists: " + slug);
		}
		category.setName(request.name().trim());
		category.setSlug(slug);
		category.setDescription(trimOrNull(request.description()));
		if (request.imageUrl() != null && !request.imageUrl().isBlank()) {
			category.setImageUrl(request.imageUrl().trim());
		}
		return CategoryResponse.from(categoryRepository.save(category));
	}

	@Transactional
	public void delete(Long id) {
		Category category = categoryRepository.findById(id)
			.orElseThrow(() -> new ResourceNotFoundException("Category not found"));
		// Prevent deleting a category that still holds products
		if (productRepository.countByCategoryId(id) > 0) {
			throw new ConflictException("Cannot delete category while products are still assigned to it");
		}
		categoryRepository.delete(category);
	}

	private String normalizeSlug(String slug) {
		return slug.trim().toLowerCase(Locale.ROOT).replaceAll("\\s+", "-");
	}

	private String trimOrNull(String value) {
		return (value == null || value.isBlank()) ? null : value.trim();
	}
}

