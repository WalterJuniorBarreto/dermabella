package com.inventario.DermaBella.repositories;


import com.inventario.DermaBella.entities.ProductBatch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface ProductBatchRepository extends JpaRepository<ProductBatch, Long> {

    @Query("SELECT pb FROM ProductBatch pb WHERE pb.product.id = :productId AND pb.currentQuantity > 0 ORDER BY pb.expirationDate ASC")
    List<ProductBatch> findAvailableBatchesByProductIdOrderByExpirationDateAsc(@Param("productId") Long productId);

    @Query("SELECT pb FROM ProductBatch pb WHERE pb.currentQuantity > 0 AND pb.expirationDate <= :targetDate ORDER BY pb.expirationDate ASC")
    List<ProductBatch> findBatchesExpiringBefore(@Param("targetDate") LocalDate targetDate);
    @Query("SELECT pb FROM ProductBatch pb WHERE pb.currentQuantity > 0 AND pb.expirationDate <= CURRENT_DATE")
    List<ProductBatch> findExpiredBatches();
}