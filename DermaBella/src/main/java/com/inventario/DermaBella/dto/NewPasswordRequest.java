package com.inventario.DermaBella.dto;


import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record NewPasswordRequest(
        @NotBlank(message = "El código de verificación es obligatorio")
        @Size(min = 6, max = 6, message = "El código debe tener exactamente 6 dígitos")
        String token,



        @NotBlank(message = "La nueva contraseña es obligatoria")
        @Size(min = 8, message = "La contraseña debe tener al menos 8 caracteres")
        @Pattern(
                regexp = "^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d@$!%*#?&_-]{8,}$",
                message = "La nueva contraseña debe contener letras y al menos un número")
        String newPassword,
        @NotBlank(message = "Debes confirmar la nueva contraseña")
        String confirmPassword

) {}