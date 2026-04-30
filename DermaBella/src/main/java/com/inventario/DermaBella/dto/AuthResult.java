package com.inventario.DermaBella.dto;

import com.inventario.DermaBella.entities.Role;

public record AuthResult(String token, String name, String email, Role role) {}
