export interface ProductResponse {
    id: number;
    name: string;
    description: string | null;
    stock: number;
    isActive: boolean;
    categoryId: number;
    categoryName: string; 
    createdAt: string;
    updatedAt: string;
    nearestExpirationDate: string | null;
    nearestExpirationQuantity: number | null;
}

export interface ProductCreateRequest {
    name: string;
    description: string;
    categoryId: number;
    stock: number; 
    expirationDate?: string | null; 
}

export interface ProductUpdateRequest {
    name: string;
    description: string;
    categoryId: number;
    isActive: boolean; 
}

export interface PageResponse<T> {
    content: T[];
    totalPages: number;
    totalElements: number;
    size: number;
    number: number;
}