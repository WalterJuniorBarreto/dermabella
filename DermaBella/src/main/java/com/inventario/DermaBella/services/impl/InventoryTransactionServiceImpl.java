package com.inventario.DermaBella.services.impl;

import com.inventario.DermaBella.dto.*;
import com.inventario.DermaBella.entities.InventoryTransaction;
import com.inventario.DermaBella.entities.Product;
import com.inventario.DermaBella.entities.ProductBatch;
import com.inventario.DermaBella.entities.TransactionType;
import com.inventario.DermaBella.entities.User;
import com.inventario.DermaBella.exceptions.InsufficientStockException;
import com.inventario.DermaBella.exceptions.ResourceNotFoundException;
import com.inventario.DermaBella.repositories.InventoryTransactionRepository;
import com.inventario.DermaBella.repositories.ProductBatchRepository;
import com.inventario.DermaBella.repositories.ProductRepository;
import com.inventario.DermaBella.repositories.UserRepository;
import com.inventario.DermaBella.services.InventoryTransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InventoryTransactionServiceImpl implements InventoryTransactionService {

    private final InventoryTransactionRepository transactionRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ProductBatchRepository batchRepository;

    @Override
    @Transactional
    public void processTransactionBatch(TransactionBatchRequest request, String userEmail) {

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado: " + userEmail));

        for (TransactionItemRequest item : request.items()) {

            Product product = productRepository.findById(item.productId())
                    .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado con ID: " + item.productId()));

            int previousStock = product.getStock();
            int newStock;

            if (request.type() == TransactionType.INGRESO) {
                if (item.expirationDate() == null) {
                    throw new IllegalArgumentException("La fecha de vencimiento es obligatoria para ingresos de inventario");
                }

                newStock = previousStock + item.quantity();

                ProductBatch newBatch = ProductBatch.builder()
                        .initialQuantity(item.quantity())
                        .currentQuantity(item.quantity())
                        .expirationDate(item.expirationDate())
                        .build();

                product.addBatch(newBatch);

            } else {
                newStock = previousStock - item.quantity();

                if (newStock < 0) {
                    throw new InsufficientStockException(
                            "Stock insuficiente para el producto: " + product.getName() +
                                    ". Disponible: " + previousStock + ", Solicitado: " + item.quantity()
                    );
                }

                int remainingToDeduct = item.quantity();

                List<ProductBatch> activeBatches = batchRepository.findAvailableBatchesByProductIdOrderByExpirationDateAsc(product.getId());

                for (ProductBatch batch : activeBatches) {
                    if (remainingToDeduct == 0) break;

                    if (batch.getCurrentQuantity() <= remainingToDeduct) {
                        remainingToDeduct -= batch.getCurrentQuantity();
                        batch.setCurrentQuantity(0);
                    } else {
                        batch.setCurrentQuantity(batch.getCurrentQuantity() - remainingToDeduct);
                        remainingToDeduct = 0;
                    }
                }
            }

            InventoryTransaction transaction = InventoryTransaction.builder()
                    .product(product)
                    .user(user)
                    .type(request.type())
                    .concept(item.concept())
                    .quantity(item.quantity())
                    .previousStock(previousStock)
                    .newStock(newStock)
                    .comment(item.comment())
                    .build();

            transactionRepository.save(transaction);

            product.setStock(newStock);
            productRepository.save(product);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public Page<DailySummaryResponse> getDailySummaries(java.time.LocalDate startDate, java.time.LocalDate endDate, Pageable pageable) {
        java.time.LocalDateTime start = (startDate != null)
                ? startDate.atStartOfDay()
                : java.time.LocalDateTime.of(2000, 1, 1, 0, 0);

        java.time.LocalDateTime end = (endDate != null)
                ? endDate.atTime(java.time.LocalTime.MAX)
                : java.time.LocalDateTime.now().plusYears(10);

        return transactionRepository.getDailySummaries(start, end, pageable)
                .map(p -> new DailySummaryResponse(
                        p.getTransactionDate().toLocalDate(),
                        p.getTotalTransactions(),
                        p.getTotalIngresos(),
                        p.getTotalEgresos()
                ));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<TransactionResponse> getTransactionsDetails(LocalDate date, Pageable pageable) {
        return transactionRepository.findDetailsByDate(date, pageable)
                .map(t -> new TransactionResponse(
                        t.getId(),
                        t.getProduct().getId(),
                        t.getProduct().getName(),
                        t.getUser().getName(),
                        t.getType(),
                        t.getConcept(),
                        t.getQuantity(),
                        t.getPreviousStock(),
                        t.getNewStock(),
                        t.getComment(),
                        t.getTransactionDate()
                ));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<TransactionResponse> getProductHistory(Long productId, Pageable pageable) {
        return transactionRepository.findHistoryByProductId(productId, pageable)
                .map(t -> new TransactionResponse(
                        t.getId(),
                        t.getProduct().getId(),
                        t.getProduct().getName(),
                        t.getUser().getName(),
                        t.getType(),
                        t.getConcept(),
                        t.getQuantity(),
                        t.getPreviousStock(),
                        t.getNewStock(),
                        t.getComment(),
                        t.getTransactionDate()
                ));
    }
}