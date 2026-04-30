package com.inventario.DermaBella.dto;

import java.util.List;

public record SalonServiceResponse(
        Long id,
        String name,
        String description,
        Long categoryId,
        String categoryName,
        List<ServiceRecipeItemResponse> recipeItems,
        Boolean isActive
) {}