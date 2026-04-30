package com.inventario.DermaBella.dto;

import java.time.LocalDateTime;
import java.util.List;

public record ServiceExecutionResponse(
        Long id,
        String salonServiceName,
        String staffName,
        String registeredBy,
        String comments,
        LocalDateTime executionDate,
        List<ServiceConsumptionItemResponse> consumedItems
) {}