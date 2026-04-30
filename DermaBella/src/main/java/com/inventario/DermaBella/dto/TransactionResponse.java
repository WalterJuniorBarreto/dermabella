package com.inventario.DermaBella.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.inventario.DermaBella.entities.TransactionConcept;
import com.inventario.DermaBella.entities.TransactionType;

import java.time.LocalDateTime;

public record TransactionResponse(
        Long id,
        Long productId,
        String productName,
        String userName,
        TransactionType type,
        TransactionConcept concept,
        Integer quantity,
        Integer previousStock,
        Integer newStock,
        String comment,

        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        LocalDateTime transactionDate
) {}