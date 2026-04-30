import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { Tags, Plus, Edit2, PowerOff, Loader2, Search, X } from 'lucide-react';
import api from '../api/axios'; 
import type { ServiceCategoryResponse } from '../types/salon.types';
import { ConfirmModal } from '../components/ui/ConfirmModel';


export default function ServiceCategoriesPage() {
    const [categories, setCategories] = useState<ServiceCategoryResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    
    const [isOpen, setIsOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    type ActionType = 'EDIT' | 'SOFT_DELETE' | null;
    const [actionState, setActionState] = useState<{ type: ActionType, payload: ServiceCategoryResponse | null }>({ type: null, payload: null });

    const fetchCategories = async () => {
        try {
            const response = await api.get('/services/categories');
            setCategories(response.data);
        } catch (error) {
            console.error("Error al cargar categorías", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchCategories(); }, []);

    const openModal = (category?: ServiceCategoryResponse) => {
        setErrorMsg(null);
        if (category) {
            setEditingId(category.id);
            setName(category.name);
            setDescription(category.description || '');
        } else {
            setEditingId(null);
            setName('');
            setDescription('');
        }
        setIsOpen(true);
    };

    const closeModals = () => {
        setActionState({ type: null, payload: null });
        setErrorMsg(null);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        setErrorMsg(null);
        try {
            if (editingId) {
                await api.put(`/services/categories/${editingId}`, { name, description });
            } else {
                await api.post('/services/categories', { name, description });
            }
            setIsOpen(false);
            fetchCategories();
        } catch (err: unknown) {
            // @ts-expect-error Manejo de error de Axios
            setErrorMsg(err.response?.data?.detail || 'Error al guardar la categoría.');
        } finally {
            setIsSaving(false);
        }
    };

    const toggleStatus = async () => {
        if (!actionState.payload) return;
        setIsSaving(true);
        try {
            await api.patch(`/services/categories/${actionState.payload.id}/toggle`);
            await fetchCategories();
            closeModals();
        } catch (error: unknown) {
            console.error("Error al cambiar estado", error);
            alert("No se pudo cambiar el estado. Revisa la consola para más detalles.");
            closeModals();
        } finally {
            setIsSaving(false);
        }
    };

    const filteredCats = categories.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2">
                        <Tags className="text-[#c9707e]" /> Categorías de Servicios
                    </h1>
                    <p className="text-sm text-gray-500">Administra las clasificaciones de los tratamientos del salón.</p>
                </div>
                <div className="flex w-full sm:w-auto gap-3">
                    <div className="relative flex-1 sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input type="text" placeholder="Buscar categoría..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#c9707e]/30 text-sm shadow-sm" />
                    </div>
                    <button onClick={() => openModal()} className="flex items-center gap-2 bg-[#c9707e] text-white px-4 py-2 rounded-xl hover:bg-[#b05f6b] transition-colors font-bold text-sm shadow-md">
                        <Plus size={18} /> Nueva
                    </button>
                </div>
            </div>

            {/* TABLA DE CATEGORÍAS */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-150">
                        <thead className="bg-gray-50/80 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase">Nombre</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase">Descripción</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase text-center">Estado</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                <tr><td colSpan={4} className="py-12 text-center"><Loader2 className="animate-spin h-8 w-8 mx-auto text-[#c9707e]" /></td></tr>
                            ) : filteredCats.map(cat => (
                                <tr key={cat.id} className="hover:bg-pink-50/40 transition-colors group">
                                    <td className="px-6 py-4 font-bold text-gray-900 text-sm">{cat.name}</td>
                                    <td className="px-6 py-4 text-sm text-gray-500">{cat.description || '-'}</td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <div className={`h-2 w-2 rounded-full ${cat.isActive ? 'bg-green-500' : 'bg-red-400'}`} />
                                            <span className={`text-xs font-bold ${cat.isActive ? 'text-gray-700' : 'text-red-500'}`}>
                                                {cat.isActive ? 'Activo' : 'Suspendido'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                                            <button 
                                                onClick={() => openModal(cat)} 
                                                title="Editar"
                                                className="p-2 text-blue-500 bg-blue-50 lg:text-gray-400 lg:bg-transparent hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button 
                                                onClick={() => setActionState({ type: 'SOFT_DELETE', payload: cat })} 
                                                title="Activar / Suspender"
                                                className="p-2 text-orange-500 bg-orange-50 lg:text-gray-400 lg:bg-transparent hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-colors"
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
            </div>

            {/* MODAL CREAR/EDITAR */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
                        <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50">
                            <h2 className="font-extrabold text-gray-900 text-lg">{editingId ? 'Editar Categoría' : 'Nueva Categoría'}</h2>
                            <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:bg-white rounded-full p-2"><X size={20}/></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {errorMsg && <div className="p-3 bg-red-50 text-red-600 text-sm font-bold rounded-lg border border-red-100">{errorMsg}</div>}
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-700 uppercase">Nombre</label>
                                <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#c9707e]/30 text-sm" placeholder="Ej. Faciales" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-700 uppercase">Descripción</label>
                                <textarea rows={3} value={description} onChange={e => setDescription(e.target.value)} className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#c9707e]/30 text-sm resize-none" placeholder="Detalles..." />
                            </div>
                            <div className="flex justify-end gap-3 pt-4 border-t border-gray-50 mt-6">
                                <button type="button" onClick={() => setIsOpen(false)} className="px-5 py-2.5 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-xl">Cancelar</button>
                                <button type="submit" disabled={isSaving || !name.trim()} className="flex items-center gap-2 px-6 py-2.5 bg-[#c9707e] text-white rounded-xl font-bold text-sm hover:bg-[#b05f6b] disabled:opacity-50 active:scale-95 shadow-md">
                                    {isSaving ? <Loader2 className="animate-spin h-4 w-4" /> : null} Guardar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal 
                isOpen={actionState.type === 'SOFT_DELETE'}
                title={actionState.payload?.isActive ? "Suspender Categoría" : "Activar Categoría"}
                message={actionState.payload?.isActive 
                    ? `¿Estás seguro que quieres desactivar la categoría "${actionState.payload?.name}"?` 
                    : `¿Volver a activar la categoría "${actionState.payload?.name}"?`}
                confirmText={actionState.payload?.isActive ? "Sí, Suspender" : "Sí, Activar"}
                isDanger={!!actionState.payload?.isActive}
                loading={isSaving}
                onConfirm={toggleStatus}
                onCancel={closeModals}
            />
        </div>
    );
}