package com.inventario.DermaBella.controller;


import com.inventario.DermaBella.dto.CreateSalonServiceRequest;
import com.inventario.DermaBella.dto.SalonServiceResponse;
import com.inventario.DermaBella.services.SalonServiceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/services/catalog")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
public class SalonServiceController {

    private final SalonServiceService salonServiceService;

    @GetMapping
    public ResponseEntity<Page<SalonServiceResponse>> getCatalog(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String searchTerm,
            Pageable pageable
    ) {
        return ResponseEntity.ok(salonServiceService.getCatalog(categoryId, searchTerm, pageable));
    }

    @PostMapping
    public ResponseEntity<Void> createSalonService(@Valid @RequestBody CreateSalonServiceRequest request) {
        salonServiceService.createService(request);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<Void> updateSalonService(@PathVariable Long id, @Valid @RequestBody CreateSalonServiceRequest request) {
        salonServiceService.updateService(id, request);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/{id}/toggle")
    public ResponseEntity<Void> toggleServiceStatus(@PathVariable Long id) {
        salonServiceService.toggleServiceStatus(id);
        return ResponseEntity.noContent().build();
    }
}