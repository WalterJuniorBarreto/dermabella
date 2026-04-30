import { useState } from 'react';
import { Scissors, Search, Plus, Loader2, Edit2, PowerOff, Filter, ChevronLeft, ChevronRight, Beaker, X } from 'lucide-react';
import { useSalonCatalog } from '../hooks/useSalonCatalog';
import { CreateSalonServiceModal } from '../components/salon/CreateSalonServiceModal';
import { ConfirmModal } from '../components/ui/ConfirmModel';
import { salonService } from '../services/salon.service';
import type { SalonServiceResponse } from '../types/salon.types';
import { EditSalonServiceModal } from '../components/salon/EditSalonServiceModal';
export default function SalonServicesPage() {
    const { 
        services, categories, loading, currentPage, totalPages, setCurrentPage, 
        searchTerm, setSearchTerm, activeCategoryId, setActiveCategoryId, handleCreate, 
        fetchServices 
    } = useSalonCatalog();

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    type ActionType = 'EDIT' | 'SOFT_DELETE' | null;
    const [actionState, setActionState] = useState<{ type: ActionType, payload: SalonServiceResponse | null }>({ type: null, payload: null });
    const [viewingRecipe, setViewingRecipe] = useState<SalonServiceResponse | null>(null);

    const closeModals = () => {
        setActionState({ type: null, payload: null });
    };

    const toggleStatus = async () => {
        if (!actionState.payload) return;
        setIsSaving(true);
        try {
            await salonService.toggleServiceStatus(actionState.payload.id);
            await fetchServices();
            closeModals();
        } catch (error) {
            console.error("Error al cambiar estado", error);
            alert("Error al cambiar el estado del servicio.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* CABECERA Y FILTROS */}
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2">
                        <Scissors className="text-[#c9707e]" /> Catálogo de Servicios
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">Gestión de tratamientos, categorías y recetas de consumo (BOM).</p>
                </div>
                
                <div className="flex flex-col sm:flex-row items-center gap-3 w-full xl:w-auto">
                    <div className="relative w-full sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input type="text" placeholder="Buscar servicio..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c9707e]/20 outline-none text-sm shadow-sm" />
                    </div>

                    <div className="relative w-full sm:w-56">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-[#c9707e]" size={16} />
                        <select value={activeCategoryId || ''} onChange={(e) => setActiveCategoryId(e.target.value ? Number(e.target.value) : null)} className="w-full pl-9 pr-8 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c9707e]/20 outline-none text-sm appearance-none cursor-pointer font-medium shadow-sm">
                            <option value="">Todas las categorías</option>
                            {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                        </select>
                    </div>

                    <button onClick={() => setIsCreateOpen(true)} className="flex items-center justify-center gap-2 text-white px-5 py-2.5 rounded-xl font-semibold shadow-md active:scale-95 transition-all bg-[#c9707e] hover:bg-[#b05f6b] w-full sm:w-auto whitespace-nowrap">
                        <Plus size={18} /> Nueva Receta
                    </button>
                </div>
            </div>

            {/* TABLA ENTERPRISE */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-175">
                        <thead className="bg-gray-50/80 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest">Tratamiento</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest">Categoría</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest text-center">Receta (Materiales)</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest text-center">Estado</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                <tr><td colSpan={5} className="px-6 py-16 text-center"><Loader2 className="animate-spin mx-auto h-8 w-8 mb-4 text-[#c9707e]" /></td></tr>
                            ) : services.length === 0 ? (
                                <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-500 font-medium text-sm">No se encontraron servicios registrados.</td></tr>
                            ) : services.map((service) => (
                                <tr key={service.id} className="hover:bg-gray-50 transition-colors group">
                                    <td className="px-6 py-4">
                                        <p className="font-extrabold text-gray-900 text-sm">{service.name}</p>
                                        <p className="text-xs text-gray-500 truncate max-w-xs">{service.description || 'Sin descripción'}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-semibold">{service.categoryName}</span>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <button 
                                            onClick={() => setViewingRecipe(service)}
                                            className="flex items-center justify-center gap-1.5 text-purple-600 bg-purple-50 px-3 py-1.5 rounded-lg w-max mx-auto hover:bg-purple-100 hover:scale-105 transition-all active:scale-95 shadow-sm border border-purple-100"
                                            title="Ver detalle de receta"
                                        >
                                            <Beaker size={14} />
                                            <span className="text-xs font-black">{service.recipeItems.length} insumos</span>
                                        </button>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <div className={`h-2 w-2 rounded-full ${service.isActive ? 'bg-green-500' : 'bg-red-400'}`} />
                                            <span className={`text-xs font-bold ${service.isActive ? 'text-gray-700' : 'text-red-500'}`}>
                                                {service.isActive ? 'Activo' : 'Suspendido'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                                            <button 
                                                onClick={() => setActionState({ type: 'EDIT', payload: service })} 
                                                className="p-2 text-blue-500 bg-blue-50 lg:text-gray-400 lg:bg-transparent hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                title="Editar Servicio"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button 
                                                onClick={() => setActionState({ type: 'SOFT_DELETE', payload: service })} 
                                                className="p-2 text-orange-500 bg-orange-50 lg:text-gray-400 lg:bg-transparent hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-colors"
                                                title="Activar / Suspender"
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
                        <span className="text-xs text-gray-500 font-medium">Página <span className="font-bold text-gray-900">{currentPage + 1}</span> de <span className="font-bold text-gray-900">{totalPages}</span></span>
                        <div className="flex gap-2">
                            <button onClick={() => setCurrentPage(currentPage - 1)} disabled={currentPage === 0} className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-50 transition-all"><ChevronLeft size={16} /></button>
                            <button onClick={() => setCurrentPage(currentPage + 1)} disabled={currentPage === totalPages - 1} className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-50 transition-all"><ChevronRight size={16} /></button>
                        </div>
                    </div>
                )}
            </div>

            <CreateSalonServiceModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} onSave={handleCreate} categories={categories} />

            <ConfirmModal 
                isOpen={actionState.type === 'SOFT_DELETE'}
                title={actionState.payload?.isActive ? "Suspender Servicio" : "Activar Servicio"}
                message={actionState.payload?.isActive 
                    ? `¿Estás seguro que quieres desactivar el servicio "${actionState.payload?.name}"? Ya no podrá ser recetado a clientes.` 
                    : `¿Volver a activar el servicio "${actionState.payload?.name}"?`}
                confirmText={actionState.payload?.isActive ? "Sí, Suspender" : "Sí, Activar"}
                isDanger={!!actionState.payload?.isActive}
                loading={isSaving}
                onConfirm={toggleStatus}
                onCancel={closeModals}
            />
            <EditSalonServiceModal 
                isOpen={actionState.type === 'EDIT'} 
                service={actionState.type === 'EDIT' ? actionState.payload : null}
                categories={categories}
                onClose={closeModals} 
                onSuccess={() => {
                    fetchServices(); 
                    closeModals();
                }} 
            />

            {viewingRecipe && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95">
                        <div className="p-5 border-b border-gray-100 bg-purple-50 flex justify-between items-center">
                            <div>
                                <h3 className="font-extrabold text-purple-900 flex items-center gap-2">
                                    <Beaker size={18} /> Receta de Insumos
                                </h3>
                                <p className="text-xs font-bold text-purple-600 mt-1">{viewingRecipe.name}</p>
                            </div>
                            <button onClick={() => setViewingRecipe(null)} className="text-purple-400 hover:text-purple-700 hover:bg-purple-100 p-2 rounded-full transition-colors"><X size={20}/></button>
                        </div>
                        <div className="p-5 max-h-[60vh] overflow-y-auto">
                            {viewingRecipe.recipeItems.length === 0 ? (
                                <p className="text-center text-sm text-gray-500 font-medium py-4">Este servicio no consume insumos del inventario.</p>
                            ) : (
                                <ul className="space-y-3">
                                    {viewingRecipe.recipeItems.map(item => (
                                        <li key={item.productId} className="flex justify-between items-center p-3 rounded-xl border border-gray-100 bg-gray-50/50">
                                            <span className="text-sm font-bold text-gray-800">{item.productName}</span>
                                            <span className="text-sm font-black text-[#c9707e] bg-pink-50 px-2 py-1 rounded-md">{item.defaultQuantity} und.</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}