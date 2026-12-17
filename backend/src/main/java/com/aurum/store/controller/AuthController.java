package com.aurum.store.controller;

import com.aurum.store.dto.AuthResponse;
import com.aurum.store.dto.LoginRequest;
import com.aurum.store.dto.RegisterRequest;
import com.aurum.store.dto.UserResponse;
import com.aurum.store.dto.ForgotPasswordRequest;
import com.aurum.store.dto.ResetPasswordRequest;
import com.aurum.store.dto.UpdateProfileRequest;
import com.aurum.store.dto.ChangePasswordRequest;
import com.aurum.store.service.PasswordResetService;
import com.aurum.store.service.AuthService;
import com.aurum.store.service.RefreshTokenService;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

	private final AuthService authService;
	private final RefreshTokenService refreshTokenService;
	private final PasswordResetService passwordResetService;

	@Value("${app.auth.cookie-secure:false}")
	private boolean cookieSecure;

	@PostMapping("/register")
	@ResponseStatus(HttpStatus.CREATED)
	public AuthResponse register(@Valid @RequestBody RegisterRequest request, HttpServletResponse response) {
		AuthResponse auth = authService.register(request);
		setRefreshCookie(response, refreshTokenService.issue(authService.findByEmail(request.email().trim().toLowerCase())));
		return auth;
	}

	@PostMapping("/login")
	public AuthResponse login(@Valid @RequestBody LoginRequest request, HttpServletResponse response) {
		AuthResponse auth = authService.login(request);
		setRefreshCookie(response, refreshTokenService.issue(authService.findByEmail(request.email().trim().toLowerCase())));
		return auth;
	}

	@PostMapping("/refresh")
	public AuthResponse refresh(
		@CookieValue(name = "aurum_refresh", required = false) String refreshToken,
		HttpServletResponse response
	) {
		if (refreshToken == null || refreshToken.isBlank()) {
			throw new com.aurum.store.exception.BadRequestException("Refresh session is missing");
		}
		RefreshTokenService.Session session = refreshTokenService.rotate(refreshToken);
		setRefreshCookie(response, session.refreshToken());
		String email = authService.extractEmail(session.accessToken());
		return new AuthResponse(session.accessToken(), authService.getProfile(email));
	}

	@PostMapping("/logout")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void logout(
		@CookieValue(name = "aurum_refresh", required = false) String refreshToken,
		HttpServletResponse response
	) {
		if (refreshToken != null) {
			refreshTokenService.revoke(refreshToken);
		}
		clearRefreshCookie(response);
	}

	@PostMapping("/forgot-password")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
		passwordResetService.requestReset(request.email());
	}

	@PostMapping("/reset-password")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
		passwordResetService.reset(request.token(), request.password());
	}

	@GetMapping("/me")
	public UserResponse me(Authentication authentication) {
		return authService.getProfile(authentication.getName());
	}

	@PutMapping("/me")
	public UserResponse updateMe(Authentication authentication, @Valid @RequestBody UpdateProfileRequest request) {
		return authService.updateProfile(authentication.getName(), request);
	}

	@PostMapping("/change-password")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void changePassword(Authentication authentication, @Valid @RequestBody ChangePasswordRequest request) {
		authService.changePassword(authentication.getName(), request);
	}

	private void setRefreshCookie(HttpServletResponse response, String refreshToken) {
		response.addHeader("Set-Cookie", ResponseCookie.from("aurum_refresh", refreshToken)
			.httpOnly(true).secure(cookieSecure).sameSite("Lax").path("/api/auth")
			.maxAge(java.time.Duration.ofDays(14)).build().toString());
	}

	private void clearRefreshCookie(HttpServletResponse response) {
		response.addHeader("Set-Cookie", ResponseCookie.from("aurum_refresh", "")
			.httpOnly(true).secure(cookieSecure).sameSite("Lax").path("/api/auth")
			.maxAge(0).build().toString());
	}
}

