package com.inventario.DermaBella.dto;

public record DailyServiceSummaryResponse(
        String date,
        Long totalTickets,
        Long totalInsumosConsumidos
) {}