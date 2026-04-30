package com.inventario.DermaBella.services.impl;


import com.inventario.DermaBella.dto.*;
import com.inventario.DermaBella.entities.*;

import com.inventario.DermaBella.exceptions.ResourceNotFoundException;
import com.inventario.DermaBella.repositories.ProductRepository;
import com.inventario.DermaBella.repositories.SalonServiceRepository;
import com.inventario.DermaBella.repositories.ServiceExecutionRepository;
import com.inventario.DermaBella.services.InventoryTransactionService;
import com.inventario.DermaBella.services.ServiceExecutionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ServiceExecutionServiceImpl implements ServiceExecutionService {

    private final ServiceExecutionRepository executionRepository;
    private final SalonServiceRepository salonServiceRepository;
    private final ProductRepository productRepository;

    private final InventoryTransactionService inventoryTransactionService;

    @Override
    @Transactional
    public void registerServiceExecution(ServiceExecutionRequest request, String userEmail) {

        SalonService salonService = salonServiceRepository.findById(request.salonServiceId())
                .orElseThrow(() -> new ResourceNotFoundException("Servicio de salón no encontrado"));

        ServiceExecution execution = ServiceExecution.builder()
                .salonService(salonService)
                .staffName(request.staffName().trim())
                .comments(request.comments())
                .registeredBy(userEmail)
                .build();

        List<TransactionItemRequest> inventoryEgresos = new ArrayList<>();

        for (ServiceConsumptionRequest itemReq : request.consumedItems()) {

            Product product = productRepository.findById(itemReq.productId())
                    .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado en catálogo"));

            ServiceConsumptionItem consumptionItem = ServiceConsumptionItem.builder()
                    .product(product)
                    .status(itemReq.status())
                    .isExtra(itemReq.isExtra())
                    .build();

            execution.addConsumedItem(consumptionItem);

            if (itemReq.status() == ConsumptionStatus.TERMINADO) {

                String kardexComment = String.format("Consumido en servicio: %s realizado por %s. %s",
                        salonService.getName(),
                        execution.getStaffName(),
                        itemReq.isExtra() ? "(Producto Extra)" : "(De Receta)"
                );

                inventoryEgresos.add(new TransactionItemRequest(
                        product.getId(),
                        1,
                        TransactionConcept.USO_SERVICIO_LOCAL,
                        kardexComment,
                        null
                ));
            }
        }

        executionRepository.save(execution);


        if (!inventoryEgresos.isEmpty()) {
            log.info("Disparando descuento automático de inventario para {} productos terminados.", inventoryEgresos.size());

            TransactionBatchRequest inventoryBatch = new TransactionBatchRequest(
                    TransactionType.EGRESO,
                    inventoryEgresos
            );

            inventoryTransactionService.processTransactionBatch(inventoryBatch, userEmail);
        }
    }


    @Override
    @Transactional(readOnly = true)
    public Page<ServiceExecutionResponse> getExecutionsHistory(String searchTerm, Pageable pageable) {
        String search = (searchTerm != null) ? searchTerm : "";

        return executionRepository.searchExecutions(search, pageable)
                .map(exec -> new ServiceExecutionResponse(
                        exec.getId(),
                        exec.getSalonService().getName(),
                        exec.getStaffName(),
                        exec.getRegisteredBy(),
                        exec.getComments(),
                        exec.getExecutionDate(),
                        // Mapeamos los detalles del ticket
                        exec.getConsumedItems().stream().map(item -> new ServiceConsumptionItemResponse(
                                item.getId(),
                                item.getProduct().getName(),
                                item.getStatus(),
                                item.getIsExtra()
                        )).toList()
                ));
    }
    @Override
    @Transactional(readOnly = true)
    public Page<DailyServiceSummaryResponse> getDailySummaries(java.time.LocalDate startDate, java.time.LocalDate endDate, Pageable pageable) {

        java.time.LocalDateTime start = (startDate != null)
                ? startDate.atStartOfDay()
                : java.time.LocalDateTime.of(2000, 1, 1, 0, 0);

        java.time.LocalDateTime end = (endDate != null)
                ? endDate.atTime(java.time.LocalTime.MAX)
                : java.time.LocalDateTime.now().plusYears(10);

        return executionRepository.getDailyExecutionSummaries(start, end, pageable)
                .map(row -> new DailyServiceSummaryResponse(
                        row[0].toString(),
                        ((Number) row[1]).longValue(),
                        ((Number) row[2]).longValue()
                ));
    }
    @Override
    @Transactional(readOnly = true)
    public List<ServiceExecutionResponse> getExecutionsByDate(java.time.LocalDate date) {

        return executionRepository.findByExecutionDate(date).stream()
                .map(execution -> new ServiceExecutionResponse(
                        execution.getId(),
                        execution.getSalonService().getName(),
                        execution.getStaffName(),
                        execution.getRegisteredBy(),
                        execution.getComments(),
                        execution.getExecutionDate(),

                        execution.getConsumedItems().stream()
                                .map(item -> new ServiceConsumptionItemResponse(
                                        item.getId(),
                                        item.getProduct().getName(),
                                        item.getStatus(),
                                        item.getIsExtra()
                                )).toList()
                ))
                .toList();
    }
}