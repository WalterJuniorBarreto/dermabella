package com.inventario.DermaBella.dto;


import com.inventario.DermaBella.entities.ConsumptionStatus;
import jakarta.validation.constraints.NotNull;

public record ServiceConsumptionRequest(
        @NotNull(message = "El ID del producto es obligatorio")
        Long productId,

        @NotNull(message = "El estado de consumo es obligatorio (TERMINADO, EN_USO, NO_USADO)")
        ConsumptionStatus status,

        @NotNull(message = "Se debe especificar si es un producto extra")
        Boolean isExtra
) {}