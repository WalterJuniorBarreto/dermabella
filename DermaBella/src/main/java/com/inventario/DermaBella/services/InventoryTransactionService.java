package com.inventario.DermaBella.services;

import com.inventario.DermaBella.dto.DailySummaryResponse;
import com.inventario.DermaBella.dto.TransactionBatchRequest;
import com.inventario.DermaBella.dto.TransactionResponse;
import com.inventario.DermaBella.entities.TransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;

public interface InventoryTransactionService {

    void processTransactionBatch(TransactionBatchRequest request, String userEmail);

    Page<DailySummaryResponse> getDailySummaries(java.time.LocalDate startDate, java.time.LocalDate endDate, Pageable pageable);
    Page<TransactionResponse> getTransactionsDetails(LocalDate date, Pageable pageable);
    Page<TransactionResponse> getProductHistory(Long productId, Pageable pageable);
}