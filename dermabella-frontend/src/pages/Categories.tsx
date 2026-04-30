import { useState } from 'react';
import { Plus, Search, Edit2, PowerOff, ChevronLeft, ChevronRight, Loader2, Tags } from 'lucide-react';

import { useCategories } from '../hooks/useCategories';
import { useCategoryActions } from '../hooks/useCategoryActions';
import { CreateCategoryModal } from '../components/categories/CreateCategoryModal';
import { EditCategoryModal } from '../components/categories/EditCategoryModal';
import { ConfirmModal } from '../components/ui/ConfirmModel';
import type { CategoryResponse } from '../types/category.types';

export default function Categories() {
    const { categories, loading, currentPage, totalPages, totalElements, goToPage, refreshCategories, searchTerm, handleSearch } = useCategories();
    const { handleCreate, handleUpdate, handleSoftDelete, actionLoading, actionError, setActionError } = useCategoryActions(refreshCategories);

    const brandBg = "bg-[#c9707e] hover:bg-[#b05f6b]";
    const brandColor = "text-[#c9707e]";
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    
    type ActionType = 'EDIT' | 'SOFT_DELETE' | null;
    const [actionState, setActionState] = useState<{ type: ActionType, payload: CategoryResponse | null }>({ type: null, payload: null });

    const closeModals = () => {
        setActionState({ type: null, payload: null });
        setActionError(null);
    };


    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2">
                        <Tags className={brandColor} /> Gestión de Categorías
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">Total registradas: <span className="font-bold text-gray-700">{totalElements}</span></p>
                </div>
                
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input 
                            type="text"
                            placeholder="Buscar en todo el sistema..."
                            value={searchTerm}
                            onChange={(e) => handleSearch(e.target.value)} 
                            className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c9707e]/20 outline-none text-sm shadow-sm"
                        />
                    </div>
                    <button 
                        onClick={() => {
                            setActionError(null);
                            setIsCreateOpen(true);
                        }} 
                        className={`flex items-center gap-2 text-white px-5 py-2.5 rounded-xl font-semibold shadow-md active:scale-95 transition-all ${brandBg} whitespace-nowrap`}
                    >
                        <Plus size={18} /> Nueva
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50/80 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest">Nombre</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest">Descripción</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest">Estado</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-16 text-center">
                                        <Loader2 className={`animate-spin mx-auto h-8 w-8 mb-4 ${brandColor}`} />
                                        <p className="text-gray-400 font-medium text-sm">Buscando categorías...</p>
                                    </td>
                                </tr>
                            ) : categories.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-gray-500 text-sm">
                                        {searchTerm ? `No se encontraron resultados para "${searchTerm}" en ninguna página.` : 'No hay categorías registradas.'}
                                    </td>
                                </tr>
                            ) : categories.map((cat) => (
                                <tr key={cat.id} className="hover:bg-pink-50/40 transition-colors group">
                                    <td className="px-6 py-4">
                                        <p className="font-bold text-gray-900 text-sm">{cat.name}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="text-xs text-gray-500 truncate max-w-xs">{cat.description || 'Sin descripción'}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className={`h-2 w-2 rounded-full ${cat.isActive ? 'bg-green-500' : 'bg-red-400'}`} />
                                            <span className={`text-xs font-bold ${cat.isActive ? 'text-gray-700' : 'text-red-500'}`}>
                                                {cat.isActive ? 'Activa' : 'Suspendida'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                                            <button 
                                                onClick={() => setActionState({ type: 'EDIT', payload: cat })} 
                                                title="Editar" 
                                                className="p-2 text-blue-500 bg-blue-50 lg:text-gray-400 lg:bg-transparent hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button 
                                                onClick={() => setActionState({ type: 'SOFT_DELETE', payload: cat })} 
                                                title="Activar/Suspender" 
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

                {!loading && totalPages > 1 && (
                    <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/30">
                        <span className="text-xs text-gray-500 font-medium">
                            Página <span className="font-bold text-gray-900">{currentPage + 1}</span> de <span className="font-bold text-gray-900">{totalPages}</span>
                        </span>
                        <div className="flex gap-2">
                            <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 0} className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-50">
                                <ChevronLeft size={16} />
                            </button>
                            <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages - 1} className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-50">
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <CreateCategoryModal isOpen={isCreateOpen} onClose={() => { setActionError(null); setIsCreateOpen(false); }} onSave={handleCreate} loading={actionLoading} errorMsg={actionError} />
            <EditCategoryModal category={actionState.type === 'EDIT' ? actionState.payload : null} onClose={closeModals} onUpdate={handleUpdate} loading={actionLoading} errorMsg={actionError} />

            <ConfirmModal 
                isOpen={actionState.type === 'SOFT_DELETE'}
                title={actionState.payload?.isActive ? "Suspender Categoría" : "Activar Categoría"}
                message={
                    actionState.payload?.isActive 
                    ? `¿Estás seguro de que deseas desactivar la categoría "${actionState.payload?.name}"? Sus productos podrían dejar de ser visibles.`
                    : `¿Deseas volver a activar la categoría "${actionState.payload?.name}"? Estará disponible nuevamente en el catálogo.`
                }
                confirmText={actionState.payload?.isActive ? "Sí, Suspender" : "Sí, Activar"}
                isDanger={actionState.payload?.isActive}
                loading={actionLoading}
                onConfirm={async () => {
                    if (actionState.payload) {
                        if (actionState.payload.isActive) {
                            if (await handleSoftDelete(actionState.payload.id)) closeModals();
                        } else {
                            if (await handleUpdate(actionState.payload.id, {
                                name: actionState.payload.name,
                                description: actionState.payload.description || '',
                                isActive: true
                            })) closeModals();
                        }
                    }
                }}
                onCancel={closeModals}
            />
        </div>
    );
}