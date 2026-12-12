package com.aurum.store.service;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

import com.aurum.store.entity.CartItem;
import com.aurum.store.entity.Role;
import com.aurum.store.entity.User;
import com.aurum.store.repository.CartItemRepository;
import com.aurum.store.repository.ProductRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

@ExtendWith(MockitoExtension.class)
class CartServiceTest {

	@Mock
	private CartItemRepository cartItemRepository;
	@Mock
	private ProductRepository productRepository;
	@Mock
	private AuthService authService;

	@InjectMocks
	private CartService cartService;

	@Test
	void secondUserCannotModifyAnotherUsersCartItem() {
		User owner = User.builder().id(1L).email("owner@aurum.com").role(Role.CUSTOMER).build();
		User intruder = User.builder().id(2L).email("other@aurum.com").role(Role.CUSTOMER).build();
		CartItem item = CartItem.builder().id(50L).user(owner).quantity(1).build();

		when(authService.findByEmail("other@aurum.com")).thenReturn(intruder);
		when(cartItemRepository.findById(50L)).thenReturn(Optional.of(item));

		assertThrows(
			AccessDeniedException.class,
			() -> cartService.updateQuantity("other@aurum.com", 50L, 2)
		);
	}
}
