
export interface CategoryResponse {
    id: number;
    name: string;
    description: string | null;
    isActive: boolean; 
    createdAt: string;
    updatedAt: string;
}

export interface CategoryCreateRequest {
    name: string;
    description: string;
}

export interface CategoryUpdateRequest {
    name: string;
    description: string;
    isActive: boolean; 
}


export interface PageResponse<T> {
    content: T[];
    totalPages: number;
    totalElements: number;
    size: number;
    number: number;
}