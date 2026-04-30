package com.inventario.DermaBella.repositories;

import com.inventario.DermaBella.entities.ServiceConsumptionItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ServiceConsumptionItemRepository extends JpaRepository<ServiceConsumptionItem, Long> {
}
