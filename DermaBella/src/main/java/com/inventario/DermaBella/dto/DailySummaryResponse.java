package com.inventario.DermaBella.dto;



import java.time.LocalDate;

public record DailySummaryResponse(
        LocalDate date,
        Long totalTransactions,
        Long totalIngresos,
        Long totalEgresos
) {}