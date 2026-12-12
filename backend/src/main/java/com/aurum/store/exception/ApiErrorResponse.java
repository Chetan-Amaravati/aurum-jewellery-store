package com.aurum.store.exception;

import java.time.Instant;
import java.util.Map;

/**
 * Consistent JSON error payload returned across all API error responses.
 */
public record ApiErrorResponse(
	Instant timestamp,
	int status,
	String message,
	Map<String, String> errors
) {}

