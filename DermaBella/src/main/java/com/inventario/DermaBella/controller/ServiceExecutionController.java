package com.inventario.DermaBella.controller;


import com.inventario.DermaBella.dto.DailyServiceSummaryResponse;
import com.inventario.DermaBella.dto.ServiceExecutionRequest;
import com.inventario.DermaBella.dto.ServiceExecutionResponse;
import com.inventario.DermaBella.services.ServiceExecutionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/services/executions")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('SUPERADMIN', 'ADMIN')")
public class ServiceExecutionController {

    private final ServiceExecutionService executionService;

    @PostMapping
    public ResponseEntity<Void> registerExecution(
            @Valid @RequestBody ServiceExecutionRequest request,
            Authentication authentication
    ) {
        executionService.registerServiceExecution(request, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }
    @GetMapping
    public ResponseEntity<org.springframework.data.domain.Page<com.inventario.DermaBella.dto.ServiceExecutionResponse>> getExecutionsHistory(
            @RequestParam(required = false) String searchTerm,
            org.springframework.data.domain.Pageable pageable
    ) {
        return ResponseEntity.ok(executionService.getExecutionsHistory(searchTerm, pageable));
    }
    @GetMapping("/summary")
    public ResponseEntity<Page<DailyServiceSummaryResponse>> getDailySummaries(
            @RequestParam(required = false) java.time.LocalDate startDate,
            @RequestParam(required = false) java.time.LocalDate endDate,
            Pageable pageable) {
        return ResponseEntity.ok(executionService.getDailySummaries(startDate, endDate, pageable));
    }
    @GetMapping("/by-date")
    public ResponseEntity<List<ServiceExecutionResponse>> getExecutionsByDate(@RequestParam java.time.LocalDate date) {
        return ResponseEntity.ok(executionService.getExecutionsByDate(date));
    }
}