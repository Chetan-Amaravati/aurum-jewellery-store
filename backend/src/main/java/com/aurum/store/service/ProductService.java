package com.aurum.store.service;

import com.aurum.store.dto.PagedResponse;
import com.aurum.store.dto.ProductRequest;
import com.aurum.store.dto.ProductResponse;
import com.aurum.store.entity.Category;
import com.aurum.store.entity.Product;
import com.aurum.store.entity.ProductImage;
import com.aurum.store.exception.ResourceNotFoundException;
import com.aurum.store.repository.CategoryRepository;
import com.aurum.store.repository.ProductRepository;
import jakarta.persistence.criteria.Predicate;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class ProductService {

	private final ProductRepository productRepository;
	private final CategoryRepository categoryRepository;
	private final FileStorageService fileStorageService;

	@Transactional(readOnly = true)
	public PagedResponse<ProductResponse> listPublicProducts(
		String categorySlug,
		String search,
		BigDecimal minPrice,
		BigDecimal maxPrice,
		String sort,
		int page,
		int size
	) {
		return findProducts(categorySlug, search, minPrice, maxPrice, sort, page, size, true);
	}

	@Transactional(readOnly = true)
	public PagedResponse<ProductResponse> listAdminProducts(
		String categorySlug,
		String search,
		String sort,
		int page,
		int size,
		boolean includeInactive
	) {
		return findProducts(categorySlug, search, null, null, sort, page, size, !includeInactive);
	}

	private PagedResponse<ProductResponse> findProducts(
		String categorySlug,
		String search,
		BigDecimal minPrice,
		BigDecimal maxPrice,
		String sort,
		int page,
		int size,
		boolean activeOnly
	) {
		int safePage = Math.max(page, 0);
		int safeSize = Math.min(Math.max(size, 1), 48);
		Pageable pageable = PageRequest.of(safePage, safeSize, resolveSort(sort));

		Specification<Product> spec = (root, query, cb) -> {
			List<Predicate> predicates = new ArrayList<>();
			if (activeOnly) {
				predicates.add(cb.isTrue(root.get("active")));
			}
			if (categorySlug != null && !categorySlug.isBlank()) {
				predicates.add(cb.equal(root.get("category").get("slug"), categorySlug.trim().toLowerCase(Locale.ROOT)));
			}
			if (search != null && !search.isBlank()) {
				String pattern = "%" + search.trim().toLowerCase(Locale.ROOT) + "%";
				predicates.add(cb.or(
					cb.like(cb.lower(root.get("name")), pattern),
					cb.like(cb.lower(root.get("description")), pattern),
					cb.like(cb.lower(root.get("purity")), pattern)
				));
			}
			if (minPrice != null) {
				predicates.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
			}
			if (maxPrice != null) {
				predicates.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
			}
			return cb.and(predicates.toArray(Predicate[]::new));
		};

		Page<ProductResponse> result = productRepository.findAll(spec, pageable)
			.map(ProductResponse::from);
		return PagedResponse.from(result);
	}

	@Transactional(readOnly = true)
	public ProductResponse getPublicProduct(Long id) {
		Product product = productRepository.findById(id)
			.filter(p -> Boolean.TRUE.equals(p.getActive()))
			.orElseThrow(() -> new ResourceNotFoundException("Product not found"));
		return ProductResponse.from(product);
	}

	@Transactional
	public ProductResponse create(ProductRequest request, List<MultipartFile> images) {
		Category category = categoryRepository.findById(request.getCategoryId())
			.orElseThrow(() -> new ResourceNotFoundException("Category not found"));

		Product product = Product.builder()
			.category(category)
			.name(request.getName().trim())
			.description(request.getDescription().trim())
			.price(request.getPrice())
			.stock(request.getStock())
			.weightGrams(request.getWeightGrams())
			.purity(request.getPurity().trim())
			.active(true)
			.build();

		List<String> storedUrls = fileStorageService.storeProductImages(images);
		for (int i = 0; i < storedUrls.size(); i++) {
			product.getImages().add(ProductImage.builder()
				.product(product)
				.imageUrl(storedUrls.get(i))
				.sortOrder(i)
				.build());
		}

		return ProductResponse.from(productRepository.save(product));
	}

	@Transactional
	public ProductResponse update(Long id, ProductRequest request, List<MultipartFile> images) {
		Product product = productRepository.findById(id)
			.orElseThrow(() -> new ResourceNotFoundException("Product not found"));
		Category category = categoryRepository.findById(request.getCategoryId())
			.orElseThrow(() -> new ResourceNotFoundException("Category not found"));

		product.setCategory(category);
		product.setName(request.getName().trim());
		product.setDescription(request.getDescription().trim());
		product.setPrice(request.getPrice());
		product.setStock(request.getStock());
		product.setWeightGrams(request.getWeightGrams());
		product.setPurity(request.getPurity().trim());

		List<String> storedUrls = fileStorageService.storeProductImages(images);
		if (!storedUrls.isEmpty()) {
			// Replace product gallery when new images are uploaded
			product.getImages().clear();
			for (int i = 0; i < storedUrls.size(); i++) {
				product.getImages().add(ProductImage.builder()
					.product(product)
					.imageUrl(storedUrls.get(i))
					.sortOrder(i)
					.build());
			}
		}

		return ProductResponse.from(productRepository.save(product));
	}

	@Transactional
	public void softDelete(Long id) {
		Product product = productRepository.findById(id)
			.orElseThrow(() -> new ResourceNotFoundException("Product not found"));
		// Soft delete preserves order history integrity
		product.setActive(false);
		productRepository.save(product);
	}

	private Sort resolveSort(String sort) {
		if (sort == null) {
			return Sort.by(Sort.Direction.DESC, "createdAt");
		}
		return switch (sort) {
			case "price_asc" -> Sort.by(Sort.Direction.ASC, "price");
			case "price_desc" -> Sort.by(Sort.Direction.DESC, "price");
			default -> Sort.by(Sort.Direction.DESC, "createdAt");
		};
	}
}

