package com.inventario.DermaBella.repositories;


import com.inventario.DermaBella.dto.DailySummaryProjection;
import com.inventario.DermaBella.dto.DailySummaryResponse;
import com.inventario.DermaBella.entities.InventoryTransaction;
import com.inventario.DermaBella.entities.TransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalDateTime;

public interface InventoryTransactionRepository extends JpaRepository<InventoryTransaction, Long> {

    @Query("SELECT CAST(t.transactionDate AS date) AS transactionDate, " +
            "COUNT(t.id) AS totalTransactions, " +
            "SUM(CASE WHEN CAST(t.type AS string) = 'INGRESO' THEN t.quantity ELSE 0 END) AS totalIngresos, " +
            "SUM(CASE WHEN CAST(t.type AS string) = 'EGRESO' THEN t.quantity ELSE 0 END) AS totalEgresos " +
            "FROM InventoryTransaction t " +
            "WHERE t.transactionDate >= :startDate AND t.transactionDate <= :endDate " +
            "GROUP BY CAST(t.transactionDate AS date) " +
            "ORDER BY CAST(t.transactionDate AS date) DESC")
    Page<DailySummaryProjection> getDailySummaries(
            @Param("startDate") java.time.LocalDateTime startDate,
            @Param("endDate") java.time.LocalDateTime endDate,
            Pageable pageable);

    @Query("SELECT t FROM InventoryTransaction t " +
            "WHERE CAST(t.transactionDate AS date) = :date " +
            "ORDER BY t.transactionDate DESC")
    Page<InventoryTransaction> findDetailsByDate(@Param("date") java.time.LocalDate date, Pageable pageable);

    @Modifying
    @Query("DELETE FROM InventoryTransaction t WHERE t.transactionDate < :cutoffDate")
    void deleteTransactionsOlderThan(@Param("cutoffDate") LocalDateTime cutoffDate);

    @Query("SELECT t FROM InventoryTransaction t WHERE t.product.id = :productId ORDER BY t.transactionDate DESC")
    Page<InventoryTransaction> findHistoryByProductId(@Param("productId") Long productId, Pageable pageable);
}