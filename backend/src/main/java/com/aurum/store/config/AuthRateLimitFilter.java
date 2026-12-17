package com.aurum.store.config;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ReadListener;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletInputStream;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import jakarta.servlet.http.HttpServletResponse;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class AuthRateLimitFilter extends OncePerRequestFilter {

	private final Map<String, Deque<Long>> attempts = new ConcurrentHashMap<>();
	private final ObjectMapper objectMapper = new ObjectMapper();

	@Override
	protected void doFilterInternal(
		HttpServletRequest request,
		HttpServletResponse response,
		FilterChain filterChain
	) throws ServletException, IOException {
		String uri = request.getRequestURI();
		if (!("POST".equals(request.getMethod())
			&& (uri.endsWith("/api/auth/login")
				|| uri.endsWith("/api/auth/register")
				|| uri.endsWith("/api/auth/forgot-password")))) {
			filterChain.doFilter(request, response);
			return;
		}

		WrappedRequest wrapped = new WrappedRequest(request);
		String ip = forwardedFor(request);
		boolean login = uri.endsWith("/api/auth/login");
		long windowMs = login ? 15 * 60 * 1000L : 60 * 60 * 1000L;
		int limit = login ? 5 : 10;
		String email = extractEmail(wrapped.body);

		if (!allow("ip:" + ip + ":" + uri, limit, windowMs)
			|| (email != null && !allow("email:" + email + ":" + uri, limit, windowMs))) {
			long retry = Math.max(1, windowMs / 1000);
			response.setStatus(429);
			response.setHeader("Retry-After", String.valueOf(retry));
			response.setContentType("application/json");
			response.getWriter().write("{\"timestamp\":\"" + Instant.now() + "\",\"status\":429,\"message\":\"Too many attempts\",\"errors\":{}}");
			return;
		}
		filterChain.doFilter(wrapped, response);
	}

	private boolean allow(String key, int limit, long windowMs) {
		long now = System.currentTimeMillis();
		Deque<Long> deque = attempts.computeIfAbsent(key, ignored -> new ArrayDeque<>());
		synchronized (deque) {
			while (!deque.isEmpty() && now - deque.peekFirst() > windowMs) deque.removeFirst();
			if (deque.size() >= limit) return false;
			deque.addLast(now);
			return true;
		}
	}

	private String forwardedFor(HttpServletRequest request) {
		String forwarded = request.getHeader("X-Forwarded-For");
		return forwarded == null || forwarded.isBlank()
			? request.getRemoteAddr()
			: forwarded.split(",")[0].trim();
	}

	private String extractEmail(byte[] body) {
		try {
			JsonNode node = objectMapper.readTree(body);
			JsonNode email = node.get("email");
			return email == null ? null : email.asText().trim().toLowerCase();
		} catch (Exception ex) {
			return null;
		}
	}

	private static class WrappedRequest extends HttpServletRequestWrapper {
		private final byte[] body;
		private WrappedRequest(HttpServletRequest request) throws IOException {
			super(request);
			body = request.getInputStream().readAllBytes();
		}
		@Override public ServletInputStream getInputStream() {
			ByteArrayInputStream in = new ByteArrayInputStream(body);
			return new ServletInputStream() {
				@Override public int read() { return in.read(); }
				@Override public boolean isFinished() { return in.available() == 0; }
				@Override public boolean isReady() { return true; }
				@Override public void setReadListener(ReadListener readListener) {}
			};
		}
		@Override public java.io.BufferedReader getReader() {
			return new java.io.BufferedReader(new java.io.InputStreamReader(getInputStream(), StandardCharsets.UTF_8));
		}
	}
}
