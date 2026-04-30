package com.inventario.DermaBella.dto;

import com.inventario.DermaBella.entities.Role;
import jakarta.validation.constraints.*;

public record UserCreateRequest(

        @NotBlank(message = "El nombre es obligatorio")
        String name,

        @NotBlank(message = "El email es obligatorio")
        @Email(message = "El formato del email no es válido")
        String email,

        @NotBlank(message = "La contraseña es obligatoria")
        @Size(min = 8, message = "La contraseña debe tener al menos 8 caracteres")
        @Pattern(regexp = "^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d@$!%*#?&_-]{8,}$",
                message = "La contraseña debe contener letras, al menos un número y símbolos válidos")
        String password,
        @NotBlank(message = "Debes confirmar la contraseña")
        String confirmPassword,
        @NotNull(message = "El rol es obligatorio (SUPERADMIN o ADMIN)")
        Role role

) {}