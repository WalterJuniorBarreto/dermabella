package com.inventario.DermaBella.dto;


import com.inventario.DermaBella.entities.TransactionConcept;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record TransactionItemRequest(

        @NotNull(message = "El ID del producto es obligatorio")
        Long productId,

        @NotNull(message = "La cantidad es obligatoria")
        @Min(value = 1, message = "La cantidad debe ser al menos 1")
        Integer quantity,

        @NotNull(message = "El concepto es obligatorio")
        TransactionConcept concept,

        @Size(max = 255, message = "El comentario no puede exceder los 255 caracteres")
        String comment,
        LocalDate expirationDate
) {}