package com.aurum.store.service;

import com.aurum.store.exception.BadRequestException;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

/**
 * Validates and saves uploaded product images with unique UUID filenames under uploads/products/.
 */
@Service
public class FileStorageService {

	private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp");
	private static final long MAX_FILE_BYTES = 5L * 1024 * 1024;
	private static final int MAX_IMAGES_PER_REQUEST = 5;

	private final Path productUploadDir;

	public FileStorageService(@Value("${app.upload.dir:uploads}") String uploadDir) {
		this.productUploadDir = Paths.get(uploadDir, "products").toAbsolutePath().normalize();
	}

	public List<String> storeProductImages(List<MultipartFile> files) {
		if (files == null || files.isEmpty()) {
			return List.of();
		}

		List<MultipartFile> nonEmpty = files.stream()
			.filter(f -> f != null && !f.isEmpty())
			.toList();

		if (nonEmpty.size() > MAX_IMAGES_PER_REQUEST) {
			throw new BadRequestException("You can upload at most 5 images per product");
		}

		try {
			Files.createDirectories(productUploadDir);
		} catch (IOException ex) {
			throw new IllegalStateException("Could not create upload directory", ex);
		}

		List<String> urls = new ArrayList<>();
		for (MultipartFile file : nonEmpty) {
			if (file.getSize() > MAX_FILE_BYTES) {
				throw new BadRequestException("Each image must be 5MB or smaller");
			}
			String ext = extractValidExtension(file.getOriginalFilename());
			String storedName = UUID.randomUUID() + "." + ext;
			Path destination = productUploadDir.resolve(storedName).normalize();
			if (!destination.startsWith(productUploadDir)) {
				throw new BadRequestException("Invalid file path");
			}
			try {
				Files.copy(file.getInputStream(), destination, StandardCopyOption.REPLACE_EXISTING);
			} catch (IOException ex) {
				throw new IllegalStateException("Failed to save uploaded image", ex);
			}
			urls.add("/uploads/products/" + storedName);
		}
		return urls;
	}

	private String extractValidExtension(String originalFilename) {
		if (originalFilename == null || !originalFilename.contains(".")) {
			throw new BadRequestException("Only jpg, png, and webp images are allowed");
		}
		String ext = originalFilename.substring(originalFilename.lastIndexOf('.') + 1)
			.toLowerCase(Locale.ROOT);
		if (!ALLOWED_EXTENSIONS.contains(ext)) {
			throw new BadRequestException("Unsupported image format. Allowed: jpg, jpeg, png, webp");
		}
		return ext;
	}
}

