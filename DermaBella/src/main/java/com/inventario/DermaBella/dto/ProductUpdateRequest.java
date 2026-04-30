package com.inventario.DermaBella.dto;


import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProductUpdateRequest(

        @NotBlank(message = "El nombre del producto es obligatorio")
        @Size(max = 100, message = "El nombre no puede exceder los 100 caracteres")
        String name,

        @Size(max = 500, message = "La descripción no puede exceder los 500 caracteres")
        String description,

        @NotNull(message = "El producto debe pertenecer a una categoría")
        Long categoryId,

        @NotNull(message = "El estado del producto es obligatorio")
        Boolean isActive
) {}