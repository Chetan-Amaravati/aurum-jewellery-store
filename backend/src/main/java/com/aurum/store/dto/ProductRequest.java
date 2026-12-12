package com.aurum.store.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ProductRequest {

	@NotNull(message = "Category is required")
	private Long categoryId;

	@NotBlank(message = "Product name is required")
	@Size(max = 150, message = "Product name must be at most 150 characters")
	private String name;

	@NotBlank(message = "Description is required")
	@Size(max = 2000, message = "Description must be at most 2000 characters")
	private String description;

	@NotNull(message = "Price is required")
	@DecimalMin(value = "1.00", message = "Price must be at least 1.00")
	private BigDecimal price;

	@NotNull(message = "Stock is required")
	@Min(value = 0, message = "Stock cannot be negative")
	private Integer stock;

	@NotNull(message = "Weight in grams is required")
	@DecimalMin(value = "0.01", message = "Weight must be greater than 0")
	private BigDecimal weightGrams;

	@NotBlank(message = "Purity is required")
	@Size(max = 40, message = "Purity must be at most 40 characters")
	private String purity;
}

