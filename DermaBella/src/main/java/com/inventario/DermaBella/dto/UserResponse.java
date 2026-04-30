package com.inventario.DermaBella.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.inventario.DermaBella.entities.Role;

import java.time.LocalDateTime;

public record UserResponse(
        Long id,
        String name,
        String email,
        Role role,
        Boolean isActive,
        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        LocalDateTime createdAt
) {}