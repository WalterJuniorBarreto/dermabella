package com.inventario.DermaBella.repositories;


import com.inventario.DermaBella.entities.SalonService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SalonServiceRepository extends JpaRepository<SalonService, Long> {

    @Query("SELECT s FROM SalonService s WHERE " +
            "(:categoryId IS NULL OR s.category.id = :categoryId) AND " +
            "LOWER(s.name) LIKE LOWER(CONCAT('%', :searchTerm, '%'))")
    Page<SalonService> searchWithFilters(
            @Param("categoryId") Long categoryId,
            @Param("searchTerm") String searchTerm,
            Pageable pageable);
}