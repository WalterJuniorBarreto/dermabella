package com.inventario.DermaBella.dto;

import com.inventario.DermaBella.entities.TransactionType;

public interface DailySummaryProjection {
    java.sql.Date getTransactionDate();
    Long getTotalTransactions();
    Long getTotalIngresos();
    Long getTotalEgresos();
}