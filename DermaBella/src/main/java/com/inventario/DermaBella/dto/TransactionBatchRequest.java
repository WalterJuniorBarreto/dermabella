package com.inventario.DermaBella.dto;


import com.inventario.DermaBella.entities.TransactionType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record TransactionBatchRequest(

        @NotNull(message = "El tipo de transacción es obligatorio")
        TransactionType type,

        @NotEmpty(message = "El lote debe contener al menos un movimiento")
        @Valid
        List<TransactionItemRequest> items
) {}