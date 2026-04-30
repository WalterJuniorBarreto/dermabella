package com.inventario.DermaBella.dto;


import java.util.List;

public record DashboardSummaryResponse(
        long totalProducts,
        long lowStockCount,
        long outOfStockCount,
        long servicesTodayCount,
        long expiringSoonCount,
        List<ExpiringProductDto> expiringProducts,
        List<SimpleProductDto> criticalProducts,
        List<SimpleServiceDto> recentServices
) {
    public record SimpleProductDto(Long id, String name, Integer stock, Integer minStock) {}
    public record SimpleServiceDto(Long id, String serviceName, String staffName, String time) {}
    public record ExpiringProductDto(Long id, String name, Integer stock, String expirationDate) {}
}