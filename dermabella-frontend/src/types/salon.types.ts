
export type ConsumptionStatus = 'TERMINADO' | 'EN_USO' | 'NO_USADO';

export interface ServiceRecipeItemResponse {
    id: number;
    productId: number;
    productName: string;
    defaultQuantity: number;
    stock: number; 
}

export interface SalonServiceResponse {
    id: number;
    name: string;
    description: string;      
    categoryId: number;       
    categoryName: string;
    recipeItems: ServiceRecipeItemResponse[];
    isActive: boolean;         
}
export interface ServiceConsumptionRequest {
    productId: number;
    status: ConsumptionStatus;
    isExtra: boolean;
}

export interface ServiceExecutionRequest {
    salonServiceId: number;
    staffName: string;
    comments?: string;
    consumedItems: ServiceConsumptionRequest[];
}
export interface ServiceCategoryResponse {
    id: number;
    name: string;
    description?: string;
    isActive: boolean;
}

export interface RecipeItemRequest {
    productId: number;
    defaultQuantity: number;
}

export interface CreateSalonServiceRequest {
    name: string;
    description?: string;
    categoryId: number;
    recipeItems: RecipeItemRequest[];
}
export interface ServiceConsumptionItemResponse {
    id: number;
    productName: string;
    status: ConsumptionStatus;
    isExtra: boolean;
}

export interface ServiceExecutionResponse {
    id: number;
    salonServiceName: string;
    staffName: string;
    registeredBy: string;
    comments?: string;
    executionDate: string;
    consumedItems: ServiceConsumptionItemResponse[];
}
export interface DailyServiceSummaryResponse {
    date: string;
    totalTickets: number;
    totalInsumosConsumidos: number;
}