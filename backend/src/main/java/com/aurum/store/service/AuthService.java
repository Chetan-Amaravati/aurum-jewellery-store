package com.aurum.store.service;

import com.aurum.store.dto.AuthResponse;
import com.aurum.store.dto.LoginRequest;
import com.aurum.store.dto.RegisterRequest;
import com.aurum.store.dto.UserResponse;
import com.aurum.store.entity.Role;
import com.aurum.store.entity.User;
import com.aurum.store.exception.ConflictException;
import com.aurum.store.exception.ResourceNotFoundException;
import com.aurum.store.repository.UserRepository;
import com.aurum.store.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Handles customer registration, credential verification, and fetching the logged-in user.
 */
@Service
@RequiredArgsConstructor
public class AuthService {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final JwtService jwtService;
	private final AuthenticationManager authenticationManager;

	@Transactional
	public AuthResponse register(RegisterRequest request) {
		String email = request.email().trim().toLowerCase();
		if (userRepository.existsByEmail(email)) {
			throw new ConflictException("An account with this email already exists");
		}

		User user = userRepository.save(User.builder()
			.name(request.name().trim())
			.email(email)
			.passwordHash(passwordEncoder.encode(request.password()))
			.phone(request.phone() != null ? request.phone().trim() : null)
			// Public registration always creates CUSTOMER accounts; admins are seeded or promoted privately
			.role(Role.CUSTOMER)
			.build());

		String token = jwtService.generateToken(user);
		return new AuthResponse(token, UserResponse.from(user));
	}

	public AuthResponse login(LoginRequest request) {
		String email = request.email().trim().toLowerCase();
		authenticationManager.authenticate(
			new UsernamePasswordAuthenticationToken(email, request.password())
		);

		User user = findByEmail(email);
		String token = jwtService.generateToken(user);
		return new AuthResponse(token, UserResponse.from(user));
	}

	public UserResponse getProfile(String email) {
		return UserResponse.from(findByEmail(email));
	}

	public String extractEmail(String accessToken) {
		return jwtService.extractEmail(accessToken);
	}

	@Transactional
	public UserResponse updateProfile(String email, com.aurum.store.dto.UpdateProfileRequest request) {
		User user = findByEmail(email);
		user.setName(request.name().trim());
		user.setPhone(request.phone() == null ? null : request.phone().trim());
		return UserResponse.from(userRepository.save(user));
	}

	@Transactional
	public void changePassword(String email, com.aurum.store.dto.ChangePasswordRequest request) {
		User user = findByEmail(email);
		if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
			throw new com.aurum.store.exception.BadRequestException("Current password is incorrect");
		}
		user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
		userRepository.save(user);
	}

	public User findByEmail(String email) {
		return userRepository.findByEmail(email.toLowerCase())
			.orElseThrow(() -> new ResourceNotFoundException("User not found"));
	}
}

