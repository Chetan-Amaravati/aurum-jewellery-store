package com.aurum.store.service;

import com.aurum.store.entity.PasswordResetToken;
import com.aurum.store.entity.User;
import com.aurum.store.exception.BadRequestException;
import com.aurum.store.repository.PasswordResetTokenRepository;
import com.aurum.store.repository.UserRepository;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PasswordResetService {

	private final UserRepository userRepository;
	private final PasswordResetTokenRepository resetTokenRepository;
	private final PasswordEncoder passwordEncoder;
	private final JavaMailSender mailSender;

	@Value("${app.mail.from:no-reply@aurum.local}")
	private String from;

	@Value("${app.mail.reset-url:http://localhost:5173/reset-password}")
	private String resetUrl;

	private final SecureRandom random = new SecureRandom();

	@Transactional
	public void requestReset(String email) {
		userRepository.findByEmail(email.trim().toLowerCase()).ifPresent(user -> {
			byte[] bytes = new byte[32];
			random.nextBytes(bytes);
			String raw = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
			resetTokenRepository.save(PasswordResetToken.builder()
				.user(user).tokenHash(hash(raw)).expiresAt(Instant.now().plusSeconds(3600)).used(false).build());
			SimpleMailMessage message = new SimpleMailMessage();
			message.setFrom(from);
			message.setTo(user.getEmail());
			message.setSubject("Aurum password reset");
			message.setText("Reset your password: " + resetUrl + "?token=" + raw);
			mailSender.send(message);
		});
	}

	@Transactional
	public void reset(String raw, String password) {
		PasswordResetToken token = resetTokenRepository.findByTokenHash(hash(raw))
			.orElseThrow(() -> new BadRequestException("Reset token is invalid"));
		if (token.isUsed() || token.getExpiresAt().isBefore(Instant.now())) {
			throw new BadRequestException("Reset token is invalid or expired");
		}
		User user = token.getUser();
		user.setPasswordHash(passwordEncoder.encode(password));
		userRepository.save(user);
		token.setUsed(true);
		resetTokenRepository.save(token);
	}

	private String hash(String raw) {
		try {
			byte[] value = MessageDigest.getInstance("SHA-256").digest(raw.getBytes(StandardCharsets.UTF_8));
			StringBuilder hex = new StringBuilder();
			for (byte item : value) hex.append(String.format("%02x", item));
			return hex.toString();
		} catch (Exception ex) {
			throw new IllegalStateException("Could not hash reset token", ex);
		}
	}
}
