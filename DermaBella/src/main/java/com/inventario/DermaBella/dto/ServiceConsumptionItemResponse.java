package com.inventario.DermaBella.dto;

import com.inventario.DermaBella.entities.ConsumptionStatus;

public record ServiceConsumptionItemResponse(
        Long id,
        String productName,
        ConsumptionStatus status,
        Boolean isExtra
) {}