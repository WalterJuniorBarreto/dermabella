package com.inventario.DermaBella.dto;

public record ServiceRecipeItemResponse(
        Long id,
        Long productId,
        String productName,
        Integer defaultQuantity,
        Integer stock
) {}