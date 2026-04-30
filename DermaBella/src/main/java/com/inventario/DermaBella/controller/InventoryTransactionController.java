package com.inventario.DermaBella.controller;

import com.inventario.DermaBella.dto.DailySummaryResponse;
import com.inventario.DermaBella.dto.ProductBatchResponse;
import com.inventario.DermaBella.dto.TransactionBatchRequest;
import com.inventario.DermaBella.dto.TransactionResponse;
import com.inventario.DermaBella.entities.ProductBatch;
import com.inventario.DermaBella.exceptions.ResourceNotFoundException;
import com.inventario.DermaBella.repositories.ProductBatchRepository;
import com.inventario.DermaBella.services.InventoryTransactionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inventory/transactions")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
public class InventoryTransactionController {

    private final InventoryTransactionService transactionService;
    private final ProductBatchRepository batchRepository;

    @PostMapping("/batch")
    public ResponseEntity<Void> processTransactionBatch(
            @Valid @RequestBody TransactionBatchRequest request,
            Authentication authentication
    ) {
        transactionService.processTransactionBatch(request, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @GetMapping("/summary")
    public ResponseEntity<Page<DailySummaryResponse>> getDailySummaries(
            @RequestParam(required = false) java.time.LocalDate startDate,
            @RequestParam(required = false) java.time.LocalDate endDate,
            Pageable pageable) {
        return ResponseEntity.ok(transactionService.getDailySummaries(startDate, endDate, pageable));
    }

    @GetMapping("/details")
    public ResponseEntity<Page<TransactionResponse>> getTransactionDetails(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            Pageable pageable
    ) {
        return ResponseEntity.ok(transactionService.getTransactionsDetails(date, pageable));
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<Page<TransactionResponse>> getProductHistory(
            @PathVariable Long productId,
            Pageable pageable
    ) {
        return ResponseEntity.ok(transactionService.getProductHistory(productId, pageable));
    }

    @GetMapping("/product/{productId}/batches")
    public ResponseEntity<List<ProductBatchResponse>> getProductBatches(@PathVariable Long productId) {

        List<ProductBatch> batches = batchRepository.findAvailableBatchesByProductIdOrderByExpirationDateAsc(productId);

        List<ProductBatchResponse> response = batches.stream()
                .map(b -> new ProductBatchResponse(
                        b.getId(),
                        b.getInitialQuantity(),
                        b.getCurrentQuantity(),
                        b.getExpirationDate(),
                        b.getCreatedAt()
                ))
                .toList();

        return ResponseEntity.ok(response);
    }
    @PutMapping("/batches/{batchId}")
    public ResponseEntity<Void> updateBatchDate(
            @PathVariable Long batchId,
            @RequestBody Map<String, String> payload
    ) {
        ProductBatch batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new ResourceNotFoundException("Lote no encontrado con ID: " + batchId));

        batch.setExpirationDate(LocalDate.parse(payload.get("expirationDate")));
        batchRepository.save(batch);

        return ResponseEntity.ok().build();
    }
}