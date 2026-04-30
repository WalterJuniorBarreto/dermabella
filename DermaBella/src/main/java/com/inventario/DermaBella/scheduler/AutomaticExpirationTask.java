package com.inventario.DermaBella.scheduler;

import com.inventario.DermaBella.entities.*;
import com.inventario.DermaBella.repositories.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class AutomaticExpirationTask {

    private final ProductBatchRepository batchRepository;
    private final ProductRepository productRepository;
    private final InventoryTransactionRepository transactionRepository;
    private final UserRepository userRepository;

    @Scheduled(cron = "0 0 0 * * ?")
    @Transactional
    public void deductExpiredProducts() {
        log.info("👻 Iniciando revisión automática de vencimientos a medianoche...");

        List<ProductBatch> expiredBatches = batchRepository.findExpiredBatches();

        if (expiredBatches.isEmpty()) {
            log.info("Todo en orden. No hay productos vencidos hoy.");
            return;
        }

        User systemUser = userRepository.findAll().stream().findFirst().orElse(null);

        for (ProductBatch batch : expiredBatches) {
            Product product = batch.getProduct();
            int qtyToExpire = batch.getCurrentQuantity();

            batch.setCurrentQuantity(0);

            int newStock = product.getStock() - qtyToExpire;
            product.setStock(newStock);
            productRepository.save(product);

            InventoryTransaction transaction = InventoryTransaction.builder()
                    .product(product)
                    .user(systemUser)
                    .type(TransactionType.EGRESO)
                    .concept(TransactionConcept.CADUCIDAD)
                    .quantity(qtyToExpire)
                    .previousStock(product.getStock() + qtyToExpire)
                    .newStock(newStock)
                    .comment("BAJA AUTOMÁTICA DEL SISTEMA: Lote caducado el " + batch.getExpirationDate())
                    .build();

            transactionRepository.save(transaction);

            log.warn("ALERTA: Dado de baja {} unidades del producto {} por vencimiento automático.", qtyToExpire, product.getName());
        }
    }
}