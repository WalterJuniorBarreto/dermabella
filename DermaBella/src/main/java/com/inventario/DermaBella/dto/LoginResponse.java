package com.inventario.DermaBella.dto;

import com.inventario.DermaBella.entities.Role;

public record LoginResponse(String name, String email, Role role) {}