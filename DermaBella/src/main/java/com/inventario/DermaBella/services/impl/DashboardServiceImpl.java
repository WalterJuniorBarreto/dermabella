package com.inventario.DermaBella.services.impl;


import com.inventario.DermaBella.dto.DashboardSummaryResponse;
import com.inventario.DermaBella.entities.ProductBatch;
import com.inventario.DermaBella.repositories.ProductBatchRepository;
import com.inventario.DermaBella.repositories.ProductRepository;
import com.inventario.DermaBella.repositories.ServiceExecutionRepository;
import com.inventario.DermaBella.services.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final ProductRepository productRepository;
    private final ServiceExecutionRepository executionRepository;
    private final ProductBatchRepository batchRepository;

    @Override
    @Transactional(readOnly = true)
    public DashboardSummaryResponse getDashboardSummary() {
        long totalProducts = productRepository.count();

        var allProducts = productRepository.findAll();
        long outOfStock = allProducts.stream().filter(p -> p.getStock() == 0).count();
        long lowStock = allProducts.stream().filter(p -> p.getStock() > 0 && p.getStock() <= 5).count();

        var criticalProducts = allProducts.stream()
                .filter(p -> p.getStock() <= 5)
                .limit(5)
                .map(p -> new DashboardSummaryResponse.SimpleProductDto(p.getId(), p.getName(), p.getStock(), 5))
                .collect(Collectors.toList());

        LocalDateTime startOfDay = LocalDateTime.of(LocalDate.now(), LocalTime.MIN);
        LocalDateTime endOfDay = LocalDateTime.of(LocalDate.now(), LocalTime.MAX);

        var allExecutions = executionRepository.findAll();
        var todayExecutions = allExecutions.stream()
                .filter(e -> e.getExecutionDate().isAfter(startOfDay) && e.getExecutionDate().isBefore(endOfDay))
                .toList();

        var recentServices = todayExecutions.stream()
                .sorted((a, b) -> b.getExecutionDate().compareTo(a.getExecutionDate()))
                .limit(5)
                .map(e -> new DashboardSummaryResponse.SimpleServiceDto(
                        e.getId(),
                        e.getSalonService().getName(),
                        e.getStaffName(),
                        e.getExecutionDate().format(DateTimeFormatter.ofPattern("HH:mm"))))
                .collect(Collectors.toList());

        LocalDate limitDate = LocalDate.now().plusMonths(2);
        List<ProductBatch> expiringBatches = batchRepository.findBatchesExpiringBefore(limitDate);

        long expiringSoonCount = expiringBatches.stream()
                .mapToLong(ProductBatch::getCurrentQuantity)
                .sum();

        var expiringProducts = expiringBatches.stream()
                .map(b -> new DashboardSummaryResponse.ExpiringProductDto(
                        b.getProduct().getId(),
                        b.getProduct().getName(),
                        b.getCurrentQuantity(),
                        b.getExpirationDate().toString()
                ))
                .collect(Collectors.toList());

        return new DashboardSummaryResponse(
                totalProducts,
                lowStock,
                outOfStock,
                todayExecutions.size(),
                expiringSoonCount,
                expiringProducts,
                criticalProducts,
                recentServices
        );
    }
}