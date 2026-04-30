package com.inventario.DermaBella.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record VerifyTokenRequest(
        @NotBlank(message = "El código no puede estar vacío")
        @Size(min = 6, max = 6, message = "El código debe tener exactamente 6 dígitos")
        String token
) {}