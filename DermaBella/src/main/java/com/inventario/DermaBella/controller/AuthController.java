package com.inventario.DermaBella.controller;

import com.inventario.DermaBella.dto.*;
import com.inventario.DermaBella.services.AuthService;
import com.inventario.DermaBella.services.impl.PasswordResetService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final PasswordResetService passwordResetService;




    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        AuthResult authResult = authService.login(request);

        ResponseCookie jwtCookie = ResponseCookie.from("jwt_cookie", authResult.token())
                .httpOnly(true)
                .secure(false)
                .path("/")
                .maxAge(86400)
                .sameSite("Lax")
                .build();

        LoginResponse responseBody = new LoginResponse(authResult.name(), authResult.email(), authResult.role());

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, jwtCookie.toString())
                .body(responseBody);
    }


    @PostMapping("/logout")
    public ResponseEntity<String> logout() {
        ResponseCookie cookie = ResponseCookie.from("jwt_cookie", "")
                .httpOnly(true)
                .path("/")
                .maxAge(0)
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body("Sesión cerrada exitosamente");
    }



    @PostMapping("/forgot-password")
    public ResponseEntity<MessageResponse> forgotPassword(@Valid @RequestBody PasswordResetRequest request) {

        passwordResetService.requestPasswordReset(request);

        return ResponseEntity.ok(
                new MessageResponse("Si el correo existe, se ha enviado un código de recuperación.")
        );
    }

    @PostMapping("/reset-password")
    public ResponseEntity<MessageResponse> resetPassword(@Valid @RequestBody NewPasswordRequest request) {

        passwordResetService.resetPassword(request);

        return ResponseEntity.ok(
                new MessageResponse("Contraseña actualizada correctamente. Ya puedes iniciar sesión.")
        );
    }
    @PostMapping("/verify-token")
    public ResponseEntity<MessageResponse> verifyToken(@Valid @RequestBody VerifyTokenRequest request) {


        passwordResetService.verifyToken(request.token());


        return ResponseEntity.ok(
                new MessageResponse("Código verificado con éxito. Identidad confirmada.")
        );
    }


    @PostMapping("/change-password")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> changePassword(@Valid @RequestBody ChangePasswordRequest request, Authentication authentication
    ) {
        authService.changePassword(authentication.getName(), request);
        return ResponseEntity.ok().build();
    }


}