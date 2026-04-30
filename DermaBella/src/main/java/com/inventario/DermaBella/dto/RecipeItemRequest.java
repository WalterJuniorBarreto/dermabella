package com.inventario.DermaBella.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record RecipeItemRequest(
        @NotNull(message = "El ID del producto es obligatorio") Long productId,
        @NotNull(message = "La cantidad teórica es obligatoria") @Min(1) Integer defaultQuantity
) {}