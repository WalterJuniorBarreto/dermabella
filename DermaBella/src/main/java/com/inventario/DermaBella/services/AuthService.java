package com.inventario.DermaBella.services;


import com.inventario.DermaBella.dto.*;

public interface AuthService {
    AuthResult login(LoginRequest request);
    void changePassword(String email, ChangePasswordRequest request);

}