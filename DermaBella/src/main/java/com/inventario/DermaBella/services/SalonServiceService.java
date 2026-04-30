package com.inventario.DermaBella.services;

import com.inventario.DermaBella.dto.CreateSalonServiceRequest;
import com.inventario.DermaBella.dto.SalonServiceResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface SalonServiceService {
    void createService(CreateSalonServiceRequest request);
    Page<SalonServiceResponse> getCatalog(Long categoryId, String searchTerm, Pageable pageable);
    void updateService(Long id, CreateSalonServiceRequest request);
    void toggleServiceStatus(Long id);
}
