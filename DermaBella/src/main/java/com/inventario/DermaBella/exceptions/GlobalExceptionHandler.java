package com.inventario.DermaBella.exceptions;


import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.net.URI;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ProblemDetail handleResourceNotFoundException(ResourceNotFoundException ex) {
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(
                HttpStatus.NOT_FOUND,
                ex.getMessage()
        );
        problemDetail.setTitle("Recurso No Encontrado");
        problemDetail.setType(URI.create("https://dermabella.com/errors/not-found"));
        problemDetail.setProperty("timestamp", LocalDateTime.now());

        return problemDetail;
    }


    @ExceptionHandler(DuplicateResourceException.class)
    public ProblemDetail handleDuplicateResourceException(DuplicateResourceException ex) {
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(
                HttpStatus.CONFLICT,
                ex.getMessage()
        );
        problemDetail.setTitle("Conflicto de Duplicidad");
        problemDetail.setType(URI.create("https://dermabella.com/errors/conflict"));
        problemDetail.setProperty("timestamp", LocalDateTime.now());

        return problemDetail;
    }


    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail handleValidationExceptions(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();

        for (FieldError error : ex.getBindingResult().getFieldErrors()) {
            errors.put(error.getField(), error.getDefaultMessage());
        }

        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_REQUEST,
                "Error de validación en los datos enviados."
        );
        problemDetail.setTitle("Bad Request - Validación Fallida");
        problemDetail.setType(URI.create("https://dermabella.com/errors/bad-request"));

        problemDetail.setProperty("invalid_fields", errors);
        problemDetail.setProperty("timestamp", LocalDateTime.now());

        return problemDetail;
    }


    @ExceptionHandler(IllegalArgumentException.class)
    public ProblemDetail handleBusinessExceptions(IllegalArgumentException ex) {
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_REQUEST,
                ex.getMessage()
        );
        problemDetail.setTitle("Regla de Negocio Violada");
        problemDetail.setType(URI.create("https://dermabella.com/errors/business-rule"));
        problemDetail.setProperty("timestamp", LocalDateTime.now());

        return problemDetail;
    }


    @ExceptionHandler(Exception.class)
    public ProblemDetail handleGlobalExceptions(Exception ex) {
        ex.printStackTrace();

        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Ocurrió un error inesperado en el servidor. Contacte al soporte."
        );
        problemDetail.setTitle("Error Interno");
        problemDetail.setType(URI.create("https://dermabella.com/errors/internal-error"));
        problemDetail.setProperty("timestamp", LocalDateTime.now());

        return problemDetail;
    }
    @ExceptionHandler(org.springframework.dao.DataIntegrityViolationException.class)
    public ProblemDetail handleDataIntegrityViolation(org.springframework.dao.DataIntegrityViolationException ex) {

        String realError = ex.getMostSpecificCause().getMessage();

        if (realError != null && (realError.toLowerCase().contains("foreign key") || realError.toLowerCase().contains("reference"))) {
            return ProblemDetail.forStatusAndDetail(
                    HttpStatus.CONFLICT,
                    "No se puede eliminar este registro de forma permanente porque tiene historial o movimientos asociados en el sistema. Se recomienda desactivarlo."
            );
        }

        return ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_REQUEST,
                "Error al guardar en la base de datos: " + realError
        );
    }
    @ExceptionHandler(BadCredentialsException.class)
    public ProblemDetail handleBadCredentialsException(BadCredentialsException ex) {
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(
                HttpStatus.UNAUTHORIZED,
                "El correo o la contraseña son incorrectos."
        );
        problemDetail.setTitle("Credenciales Inválidas");
        problemDetail.setType(URI.create("https://dermabella.com/errors/unauthorized"));
        problemDetail.setProperty("timestamp", LocalDateTime.now());

        return problemDetail;
    }
    @ExceptionHandler(InsufficientStockException.class)
    public ProblemDetail handleInsufficientStockException(InsufficientStockException ex) {
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, ex.getMessage());
        problemDetail.setTitle("Stock Insuficiente");
        return problemDetail;
    }
}