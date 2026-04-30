package com.inventario.DermaBella.repositories;

import com.inventario.DermaBella.entities.ServiceRecipeItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ServiceRecipeItemRepository extends JpaRepository<ServiceRecipeItem, Long> {
    List<ServiceRecipeItem> findByServiceId(Long serviceId);
}