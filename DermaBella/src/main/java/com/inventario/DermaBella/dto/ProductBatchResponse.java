package com.inventario.DermaBella.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record ProductBatchResponse(
        Long id,
        Integer initialQuantity,
        Integer currentQuantity,
        LocalDate expirationDate,
        LocalDateTime createdAt
) {}