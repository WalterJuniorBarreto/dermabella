import { useState } from 'react';
import { Plus, Search, Edit2, PowerOff, ChevronLeft, ChevronRight, Loader2, Package, Filter, ChevronDown, ClipboardList, ArrowDownRight, ArrowUpRight, AlertTriangle, CalendarDays } from 'lucide-react';

import { ProductHistoryModal } from '../components/products/ProductHistoryModal';
import { useProducts } from '../hooks/useProducts';
import { useProductActions } from '../hooks/useProductActions';
import type { TransactionType } from '../types/inventory.types';
import { CreateProductModal } from '../components/products/CreateProductModal';
import { EditProductModal } from '../components/products/EditProductModal';
import type { ProductResponse } from '../types/product.types';
import { ConfirmModal } from '../components/ui/ConfirmModel';
import { useCategoryList } from '../hooks/useCategoryList';
import { QuickTransactionModal } from '../components/inventory/QuickTransactionModal';
import { ProductBatchesModal } from '../components/products/ProductBatchesModal';

export default function Products() {
    const { products, loading: productsLoading, currentPage, totalPages, totalElements, goToPage, refreshProducts, searchTerm, handleSearch } = useProducts();
    const { handleCreate, handleUpdate, handleSoftDelete, actionLoading, actionError, setActionError } = useProductActions(refreshProducts);
    
    const [activeCategoryId, setActiveCategoryId] = useState<number | null>(null);
    const { categories } = useCategoryList();

    const brandBg = "bg-[#c9707e] hover:bg-[#b05f6b]";
    const brandColor = "text-[#c9707e]";
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    
    const [historyState, setHistoryState] = useState<{isOpen: boolean, productId: number | null, productName: string}>({
        isOpen: false, productId: null, productName: ''
    });
    
    const [quickTxState, setQuickTxState] = useState<{isOpen: boolean, product: ProductResponse | null, type: TransactionType | null}>({
        isOpen: false, product: null, type: null
    });

    const [batchesState, setBatchesState] = useState<{isOpen: boolean, productId: number | null, productName: string}>({
        isOpen: false, productId: null, productName: ''
    });
    
    type ActionType = 'EDIT' | 'SOFT_DELETE' | null;
    const [actionState, setActionState] = useState<{ type: ActionType, payload: ProductResponse | null }>({ type: null, payload: null });

    const closeModals = () => {
        setActionState({ type: null, payload: null });
        setActionError(null);
    };

    const filteredProducts = activeCategoryId 
        ? products.filter(p => p.categoryId === activeCategoryId) 
        : products;

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col gap-5">
                
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2">
                            <Package className={brandColor} /> Catálogo de Productos
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">Total registrados: <span className="font-bold text-gray-700">{totalElements}</span></p>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row items-center gap-3 w-full xl:w-auto">
                        
                        <div className="relative w-full sm:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                            <input 
                                type="text" 
                                placeholder="Buscar en todo el sistema..." 
                                value={searchTerm} 
                                onChange={(e) => handleSearch(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c9707e]/20 outline-none text-sm shadow-sm"
                            />
                        </div>

                        <div className="relative w-full sm:w-56">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-[#c9707e]" size={16} />
                            <select
                                value={activeCategoryId || ''}
                                onChange={(e) => setActiveCategoryId(e.target.value ? Number(e.target.value) : null)}
                                className="w-full pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c9707e]/20 outline-none text-sm shadow-sm appearance-none cursor-pointer font-medium text-gray-700"
                            >
                                <option value="">Todas las categorías</option>
                                {categories.filter(c => c.isActive).map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                        </div>

                        <button 
                            onClick={() => { setActionError(null); setIsCreateOpen(true); }} 
                            className={`flex items-center justify-center gap-2 text-white px-5 py-2 rounded-xl font-semibold shadow-md active:scale-95 transition-all ${brandBg} w-full sm:w-auto whitespace-nowrap`}
                        >
                            <Plus size={18} /> Nuevo Producto
                        </button>
                    </div>
                </div>

            </div>

            {/* TABLA ENTERPRISE */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50/80 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest">Producto</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest">Categoría</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest">Stock</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest">Vencimiento (Próx)</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest">Estado</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {productsLoading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-16 text-center">
                                        <Loader2 className={`animate-spin mx-auto h-8 w-8 mb-4 ${brandColor}`} />
                                        <p className="text-gray-400 font-medium text-sm">Cargando inventario...</p>
                                    </td>
                                </tr>
                            ) : filteredProducts.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500 text-sm">
                                        {searchTerm ? `No se encontraron resultados para "${searchTerm}" en ninguna página.` : 'No hay productos registrados.'}
                                    </td>
                                </tr>
                            ) : filteredProducts.map((product) => (
                                <tr key={product.id} className="hover:bg-pink-50/40 transition-colors group">
                                    <td className="px-6 py-4">
                                        <p className="font-bold text-gray-900 text-sm">{product.name}</p>
                                        <p className="text-xs text-gray-500 truncate max-w-xs">{product.description || 'Sin descripción'}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-semibold">{product.categoryName}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`font-black ${product.stock > 10 ? 'text-gray-900' : product.stock > 0 ? 'text-orange-500' : 'text-red-500'}`}>
                                            {product.stock} un.
                                        </span>
                                    </td>

                                    <td className="px-6 py-4">
                                        {product.stock > 0 && product.nearestExpirationDate ? (
                                            <button 
                                                onClick={() => setBatchesState({ isOpen: true, productId: product.id, productName: product.name })}
                                                title="Ver todos los lotes"
                                                className="flex flex-col items-start gap-1 p-2 -ml-2 rounded-xl hover:bg-orange-50 transition-colors border border-transparent hover:border-orange-100 text-left"
                                            >
                                                <span className="flex items-center gap-1.5 text-[10px] uppercase font-black px-2 py-0.5 rounded-md bg-orange-100 text-orange-700">
                                                    <AlertTriangle size={12} strokeWidth={3} /> {product.nearestExpirationQuantity} un.
                                                </span>
                                                <span className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                                                    <CalendarDays size={14} className="text-gray-400" /> {product.nearestExpirationDate}
                                                </span>
                                            </button>
                                        ) : (
                                            <span className="text-xs font-medium text-gray-400 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                                                Sin lotes activos
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className={`h-2 w-2 rounded-full ${product.isActive ? 'bg-green-500' : 'bg-red-400'}`} />
                                            <span className={`text-xs font-bold ${product.isActive ? 'text-gray-700' : 'text-red-500'}`}>
                                                {product.isActive ? 'Activo' : 'Suspendido'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        
                                        <div className="flex justify-end gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                                            
                                            <button 
                                                onClick={() => setQuickTxState({ isOpen: true, product: product, type: 'INGRESO' })}
                                                title="Registrar Ingreso"
                                                className="p-2 text-green-600 bg-green-50 lg:bg-transparent hover:bg-green-100 rounded-lg transition-colors"
                                            >
                                                <ArrowDownRight size={16} strokeWidth={3} />
                                            </button>

                                            <button 
                                                onClick={() => setQuickTxState({ isOpen: true, product: product, type: 'EGRESO' })}
                                                title="Registrar Egreso"
                                                className="p-2 text-red-600 bg-red-50 lg:bg-transparent hover:bg-red-100 rounded-lg transition-colors"
                                            >
                                                <ArrowUpRight size={16} strokeWidth={3} />
                                            </button>
                                            
                                            <div className="w-px h-6 bg-gray-200 mx-1 my-auto hidden lg:block"></div> 

                                            <button 
                                                onClick={() => setHistoryState({ isOpen: true, productId: product.id, productName: product.name })} 
                                                title="Ver Kardex del Producto"
                                                className="p-2 text-purple-600 bg-purple-50 lg:text-gray-400 lg:bg-transparent hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                                            >
                                                <ClipboardList size={16} />
                                            </button>

                                            <button 
                                                onClick={() => setActionState({ type: 'EDIT', payload: product })} 
                                                title="Editar"
                                                className="p-2 text-blue-500 bg-blue-50 lg:text-gray-400 lg:bg-transparent hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                            >
                                                <Edit2 size={16} />
                                            </button>

                                            <button 
                                                onClick={() => setActionState({ type: 'SOFT_DELETE', payload: product })} 
                                                title="Activar / Suspender"
                                                className="p-2 text-orange-500 bg-orange-50 lg:text-gray-400 lg:bg-transparent hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-all"
                                            >
                                                <PowerOff size={16} />
                                            </button>

                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* PAGINACIÓN */}
                {!productsLoading && totalPages > 1 && (
                    <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/30">
                        <span className="text-xs text-gray-500 font-medium">Página <span className="font-bold text-gray-900">{currentPage + 1}</span> de <span className="font-bold text-gray-900">{totalPages}</span></span>
                        <div className="flex gap-2">
                            <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 0} className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-50"><ChevronLeft size={16} /></button>
                            <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages - 1} className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-50"><ChevronRight size={16} /></button>
                        </div>
                    </div>
                )}
            </div>

            {/* MODALES */}
            <CreateProductModal isOpen={isCreateOpen} onClose={() => { setActionError(null); setIsCreateOpen(false); }} onSave={handleCreate} categories={categories} loading={actionLoading} errorMsg={actionError} />
            <EditProductModal product={actionState.type === 'EDIT' ? actionState.payload : null} categories={categories} onClose={closeModals} onUpdate={handleUpdate} loading={actionLoading} errorMsg={actionError} />

            <ConfirmModal 
                isOpen={actionState.type === 'SOFT_DELETE'}
                title={actionState.payload?.isActive ? "Suspender Producto" : "Activar Producto"}
                message={actionState.payload?.isActive ? `¿Estas seguro que quieres desactivar "${actionState.payload?.name}" podrias afectar a pk relacionados a este producto?` : `¿Volver a activar "${actionState.payload?.name}"?`}
                confirmText={actionState.payload?.isActive ? "Sí, Suspender" : "Sí, Activar"}
                isDanger={actionState.payload?.isActive}
                loading={actionLoading}
                onConfirm={async () => {
                    if (actionState.payload) {
                        if (actionState.payload.isActive) {
                            if (await handleSoftDelete(actionState.payload.id)) closeModals();
                        } else {
                            if (await handleUpdate(actionState.payload.id, {
                                name: actionState.payload.name, description: actionState.payload.description || '', categoryId: actionState.payload.categoryId, isActive: true 
                            })) closeModals();
                        }
                    }
                }}
                onCancel={closeModals}
            />

            <ProductHistoryModal 
                isOpen={historyState.isOpen}
                productId={historyState.productId}
                productName={historyState.productName}
                onClose={() => setHistoryState({ isOpen: false, productId: null, productName: '' })}
            />

            <QuickTransactionModal 
                isOpen={quickTxState.isOpen}
                product={quickTxState.product}
                type={quickTxState.type}
                onClose={() => setQuickTxState({ isOpen: false, product: null, type: null })}
                onSuccess={refreshProducts} 
            />

            <ProductBatchesModal 
                isOpen={batchesState.isOpen}
                productId={batchesState.productId}
                productName={batchesState.productName}
                onClose={() => setBatchesState({ isOpen: false, productId: null, productName: '' })}
            />
        </div>
    );
}