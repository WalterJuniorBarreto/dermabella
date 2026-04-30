
export type TransactionType = 'INGRESO' | 'EGRESO';

export type TransactionConcept = 
    | 'COMPRA_PROVEEDOR' 
    | 'AJUSTE_INVENTARIO_POSITIVO' 
    | 'USO_SERVICIO_LOCAL' 
    | 'MERMA_PERDIDA' 
    | 'CADUCIDAD' 
    | 'AJUSTE_INVENTARIO_NEGATIVO'
    | 'OTROS'; 
export interface TransactionItemRequest {
    productId: number;
    quantity: number;
    concept: TransactionConcept;
    comment?: string;
    expirationDate?: string | null;
}

export interface TransactionBatchRequest {
    type: TransactionType;
    items: TransactionItemRequest[];
}

export interface DailySummaryResponse {
    date: string;
    totalTransactions: number;
    totalIngresos: number;
    totalEgresos: number;  
}

export interface TransactionResponse {
    id: number;
    productId: number;
    productName: string;
    userName: string;
    type: TransactionType;
    concept: TransactionConcept;
    quantity: number;
    previousStock: number;
    newStock: number;
    comment: string | null;
    transactionDate: string;
}

export interface PageResponse<T> {
    content: T[];
    totalPages: number;
    totalElements: number;
    size: number;
    number: number;
}
export interface ProductBatchResponse {
    id: number;
    initialQuantity: number;
    currentQuantity: number;
    expirationDate: string;
    createdAt: string;
}