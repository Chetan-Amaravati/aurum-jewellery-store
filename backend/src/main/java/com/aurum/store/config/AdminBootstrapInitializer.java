package com.aurum.store.config;

import com.aurum.store.entity.Role;
import com.aurum.store.entity.User;
import com.aurum.store.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@Profile("prod")
@RequiredArgsConstructor
public class AdminBootstrapInitializer implements CommandLineRunner {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;

	@Value("${ADMIN_BOOTSTRAP_EMAIL:}")
	private String adminEmail;

	@Value("${ADMIN_BOOTSTRAP_PASSWORD:}")
	private String adminPassword;

	@Override
	public void run(String... args) {
		if (userRepository.existsByRole(Role.ADMIN)) {
			return;
		}
		if (adminEmail.isBlank() || adminPassword.isBlank()) {
			throw new IllegalStateException(
				"ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD are required when no admin exists"
			);
		}
		userRepository.save(User.builder()
			.name("Aurum Administrator")
			.email(adminEmail.trim().toLowerCase())
			.passwordHash(passwordEncoder.encode(adminPassword))
			.role(Role.ADMIN)
			.build());
	}
}
