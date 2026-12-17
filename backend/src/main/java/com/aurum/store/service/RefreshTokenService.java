package com.aurum.store.service;

import com.aurum.store.entity.RefreshToken;
import com.aurum.store.entity.User;
import com.aurum.store.exception.BadRequestException;
import com.aurum.store.repository.RefreshTokenRepository;
import com.aurum.store.security.JwtService;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class RefreshTokenService {

	private final RefreshTokenRepository refreshTokenRepository;
	private final JwtService jwtService;
	private final SecureRandom secureRandom = new SecureRandom();

	@Transactional
	public String issue(User user) {
		byte[] bytes = new byte[32];
		secureRandom.nextBytes(bytes);
		String raw = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
		refreshTokenRepository.save(RefreshToken.builder()
			.user(user)
			.tokenHash(hash(raw))
			.expiresAt(Instant.now().plusSeconds(60 * 60 * 24 * 14))
			.revoked(false)
			.build());
		return raw;
	}

	@Transactional
	public Session rotate(String raw) {
		RefreshToken token = refreshTokenRepository.findByTokenHash(hash(raw))
			.orElseThrow(() -> new BadRequestException("Refresh session is invalid"));
		if (token.isRevoked() || token.getExpiresAt().isBefore(Instant.now())) {
			throw new BadRequestException("Refresh session is invalid");
		}
		token.setRevoked(true);
		refreshTokenRepository.save(token);
		return new Session(issue(token.getUser()), jwtService.generateToken(token.getUser()));
	}

	@Transactional
	public void revoke(String raw) {
		refreshTokenRepository.findByTokenHash(hash(raw)).ifPresent(token -> {
			token.setRevoked(true);
			refreshTokenRepository.save(token);
		});
	}

	@Transactional
	public void revokeAll(User user) {
		refreshTokenRepository.deleteByUserId(user.getId());
	}

	public String hash(String raw) {
		try {
			MessageDigest digest = MessageDigest.getInstance("SHA-256");
			byte[] value = digest.digest(raw.getBytes(StandardCharsets.UTF_8));
			StringBuilder hex = new StringBuilder();
			for (byte item : value) {
				hex.append(String.format("%02x", item));
			}
			return hex.toString();
		} catch (Exception ex) {
			throw new IllegalStateException("Could not hash refresh token", ex);
		}
	}

	public record Session(String refreshToken, String accessToken) {}
}
