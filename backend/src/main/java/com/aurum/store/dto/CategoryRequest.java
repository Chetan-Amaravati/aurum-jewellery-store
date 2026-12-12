package com.aurum.store.dto;

import com.aurum.store.entity.Category;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CategoryRequest(
	@NotBlank(message = "Category name is required")
	@Size(max = 80, message = "Category name must be at most 80 characters")
	String name,

	@NotBlank(message = "Category slug is required")
	@Size(max = 50, message = "Slug must be at most 50 characters")
	String slug,

	@Size(max = 500, message = "Description must be at most 500 characters")
	String description,

	@Size(max = 500, message = "Image URL must be at most 500 characters")
	String imageUrl
) {}

