package com.inventario.DermaBella.repositories;


import com.inventario.DermaBella.entities.ServiceExecution;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ServiceExecutionRepository extends JpaRepository<ServiceExecution, Long> {

    @Query("SELECT e FROM ServiceExecution e WHERE " +
            "LOWER(e.staffName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
            "LOWER(e.salonService.name) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
            "ORDER BY e.executionDate DESC")
    Page<ServiceExecution> searchExecutions(@Param("searchTerm") String searchTerm, Pageable pageable);
    @Query("SELECT CAST(e.executionDate AS date) AS executionDate, " +
            "COUNT(DISTINCT e.id) AS totalTickets, " +
            "COALESCE(SUM(CASE WHEN CAST(i.status AS string) = 'TERMINADO' THEN 1 ELSE 0 END), 0) AS totalInsumosConsumidos " +
            "FROM ServiceExecution e " +
            "LEFT JOIN e.consumedItems i " +
            "WHERE (CAST(:startDate AS date) IS NULL OR CAST(e.executionDate AS date) >= CAST(:startDate AS date)) " +
            "AND (CAST(:endDate AS date) IS NULL OR CAST(e.executionDate AS date) <= CAST(:endDate AS date)) " +
            "GROUP BY CAST(e.executionDate AS date) " +
            "ORDER BY CAST(e.executionDate AS date) DESC")
    Page<Object[]> getDailyExecutionSummaries(
            @Param("startDate") java.time.LocalDateTime startDate,
            @Param("endDate") java.time.LocalDateTime endDate,
            Pageable pageable);
    @Query("SELECT e FROM ServiceExecution e WHERE CAST(e.executionDate AS date) = CAST(:date AS date) ORDER BY e.executionDate DESC")
    List<ServiceExecution> findByExecutionDate(@Param("date") java.time.LocalDate date);
}