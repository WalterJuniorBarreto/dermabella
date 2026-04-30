package com.inventario.DermaBella.dto;

import com.fasterxml.jackson.annotation.JsonFormat;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record ProductResponse(
        Long id,
        String name,
        String description,
        Integer stock,
        Boolean isActive,
        Long categoryId,
        String categoryName,

        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        LocalDateTime createdAt,

        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        LocalDateTime updatedAt,
        LocalDate nearestExpirationDate,
        Integer nearestExpirationQuantity
) {}
