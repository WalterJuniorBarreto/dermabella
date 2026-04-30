package com.inventario.DermaBella.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record CreateSalonServiceRequest(
        @NotBlank(message = "El nombre del servicio es obligatorio") String name,
        String description,
        @NotNull(message = "La categoría es obligatoria") Long categoryId,

        @NotEmpty(message = "Un servicio debe tener al menos 1 producto en su receta")
        @Valid List<RecipeItemRequest> recipeItems
) {}