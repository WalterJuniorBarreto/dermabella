package com.inventario.DermaBella.dto;

public record ServiceCategoryResponse(
        Long id,
        String name,
        String description,
        Boolean isActive
) {}