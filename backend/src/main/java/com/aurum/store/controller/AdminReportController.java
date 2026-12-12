package com.aurum.store.controller;

import com.aurum.store.dto.AdminSummaryResponse;
import com.aurum.store.dto.CustomerSummaryResponse;
import com.aurum.store.service.AdminReportService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Exposes customer directory and sales analytics summary endpoints for the admin dashboard.
 */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminReportController {

	private final AdminReportService adminReportService;

	@GetMapping("/customers")
	public List<CustomerSummaryResponse> listCustomers() {
		return adminReportService.listCustomers();
	}

	@GetMapping("/reports/summary")
	public AdminSummaryResponse getSalesSummary() {
		return adminReportService.getSalesSummary();
	}
}
