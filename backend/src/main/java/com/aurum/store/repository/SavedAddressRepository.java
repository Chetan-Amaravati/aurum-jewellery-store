package com.aurum.store.repository;

import com.aurum.store.entity.SavedAddress;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SavedAddressRepository extends JpaRepository<SavedAddress, Long> {
	List<SavedAddress> findByUserIdOrderByDefaultAddressDescIdAsc(Long userId);
	Optional<SavedAddress> findByIdAndUserId(Long id, Long userId);

	@Modifying
	@Query("update SavedAddress a set a.defaultAddress = false where a.user.id = :userId")
	void clearDefaults(@Param("userId") Long userId);
}
