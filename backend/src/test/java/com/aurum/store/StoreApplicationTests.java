package com.aurum.store;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@ActiveProfiles("test")
@AutoConfigureMockMvc
class StoreApplicationTests {

	@Autowired
	private MockMvc mockMvc;

	@Test
	void contextLoads() {
	}

	@Test
	@WithMockUser(username = "customer@aurum.com", roles = "CUSTOMER")
	void customerCannotReadAdminEndpoints() throws Exception {
		for (String path : new String[] {
			"/api/admin/products",
			"/api/admin/categories",
			"/api/admin/orders",
			"/api/admin/orders/1",
			"/api/admin/customers",
			"/api/admin/reports/summary"
		}) {
			mockMvc.perform(get(path)).andExpect(status().isForbidden());
		}
	}

	@Test
	void repeatedLoginAttemptsAreThrottled() throws Exception {
		for (int i = 0; i < 5; i++) {
			mockMvc.perform(post("/api/auth/login")
					.header("X-Forwarded-For", "198.51.100.240")
					.contentType(APPLICATION_JSON)
					.content("{\"email\":\"limited@example.com\",\"password\":\"wrong-password\"}"));
		}
		mockMvc.perform(post("/api/auth/login")
				.header("X-Forwarded-For", "198.51.100.240")
				.contentType(APPLICATION_JSON)
				.content("{\"email\":\"limited@example.com\",\"password\":\"wrong-password\"}"))
			.andExpect(status().isTooManyRequests());
	}
}
