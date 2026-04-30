package com.inventario.DermaBella.dto;

import jakarta.validation.constraints.NotBlank;

public record ServiceCategoryRequest(
        @NotBlank(message = "El nombre de la categoría es obligatorio")
        String name,

        String description
) {}