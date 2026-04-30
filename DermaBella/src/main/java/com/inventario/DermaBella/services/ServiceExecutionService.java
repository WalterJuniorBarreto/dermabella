package com.inventario.DermaBella.services;

import com.inventario.DermaBella.dto.DailyServiceSummaryResponse;
import com.inventario.DermaBella.dto.ServiceExecutionRequest;
import com.inventario.DermaBella.dto.ServiceExecutionResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface ServiceExecutionService {
    void registerServiceExecution(ServiceExecutionRequest request, String userEmail);
    org.springframework.data.domain.Page<com.inventario.DermaBella.dto.ServiceExecutionResponse> getExecutionsHistory(String searchTerm, org.springframework.data.domain.Pageable pageable);
    Page<DailyServiceSummaryResponse> getDailySummaries(java.time.LocalDate startDate, java.time.LocalDate endDate, Pageable pageable);
    List<ServiceExecutionResponse> getExecutionsByDate(java.time.LocalDate date);

}
