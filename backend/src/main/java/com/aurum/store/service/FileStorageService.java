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
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import javax.imageio.ImageIO;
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
			BufferedImage image;
			try {
				validateMagicBytes(file.getBytes());
				image = ImageIO.read(new ByteArrayInputStream(file.getBytes()));
			} catch (IOException ex) {
				throw new BadRequestException("The uploaded file is not a readable image");
			}
			if (image == null) {
				throw new BadRequestException("The uploaded file is not a supported image");
			}
			if (image.getWidth() > 8000 || image.getHeight() > 8000) {
				throw new BadRequestException("Image dimensions must be at most 8000 x 8000");
			}
			String storedName = UUID.randomUUID() + ".jpg";
			Path destination = productUploadDir.resolve(storedName).normalize();
			if (!destination.startsWith(productUploadDir)) {
				throw new BadRequestException("Invalid file path");
			}
			try {
				BufferedImage rgb = new BufferedImage(image.getWidth(), image.getHeight(), BufferedImage.TYPE_INT_RGB);
				Graphics2D graphics = rgb.createGraphics();
				graphics.drawImage(image, 0, 0, null);
				graphics.dispose();
				ImageIO.write(rgb, "jpg", destination.toFile());
			} catch (IOException ex) {
				throw new BadRequestException("Failed to process uploaded image");
			}
			urls.add("/uploads/products/" + storedName);
		}
		return urls;
	}

	private void validateMagicBytes(byte[] bytes) {
		if (bytes == null || bytes.length < 12) {
			throw new BadRequestException("The uploaded file is not a supported image");
		}
		boolean jpeg = bytes[0] == (byte) 0xff && bytes[1] == (byte) 0xd8;
		boolean png = bytes[0] == (byte) 0x89 && bytes[1] == 'P' && bytes[2] == 'N' && bytes[3] == 'G';
		boolean webp = bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
			&& bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P';
		if (!jpeg && !png && !webp) {
			throw new BadRequestException("The uploaded file is not a supported image");
		}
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

