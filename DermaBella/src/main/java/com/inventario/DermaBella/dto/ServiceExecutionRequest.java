package com.inventario.DermaBella.dto;


import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record ServiceExecutionRequest(
        @NotNull(message = "El ID del servicio base es obligatorio")
        Long salonServiceId,

        @NotBlank(message = "El nombre del staff que realizó el servicio es obligatorio")
        String staffName,

        String comments,

        @NotEmpty(message = "La lista de productos consumidos no puede estar vacía")
        @Valid
        List<ServiceConsumptionRequest> consumedItems
) {}