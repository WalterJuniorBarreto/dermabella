import { useState, useEffect, type ChangeEvent, type FormEvent } from 'react';
import { X, Loader2, Edit3 } from 'lucide-react';
import type { CategoryResponse, CategoryUpdateRequest } from '../../types/category.types';
import { Alert } from '../ui/Alert'; 
import { Input } from '../ui/Input'; 

interface EditCategoryModalProps {
    category: CategoryResponse | null;
    onClose: () => void;
    onUpdate: (id: number, data: CategoryUpdateRequest) => Promise<boolean>;
    loading: boolean;
    errorMsg: string | null;
}

export const EditCategoryModal = ({ category, onClose, onUpdate, loading, errorMsg }: EditCategoryModalProps) => {
    const [formData, setFormData] = useState<CategoryUpdateRequest>({
        name: '',
        description: '',
        isActive: true
    });

    useEffect(() => {
        if (category) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setFormData({
                name: category.name,
                description: category.description || '',
                isActive: category.isActive
            });
        }
    }, [category]);

    if (!category) return null;

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        let value: string | boolean = e.target.value;
        if (e.target.name === 'isActive') value = value === 'true'; 
        setFormData({ ...formData, [e.target.name]: value });
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const success = await onUpdate(category.id, formData);
        if (success) onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-300">
                
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                        <Edit3 className="text-blue-500 h-5 w-5" />
                        <h2 className="text-xl font-extrabold text-gray-900">Editar Categoría</h2>
                    </div>
                    <button onClick={onClose} disabled={loading} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    {errorMsg && <Alert type="error" message={errorMsg} />}

                    <Input label="Nombre de la Categoría" name="name" type="text" required value={formData.name} onChange={handleChange} disabled={loading} />

                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-gray-700">Descripción</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} disabled={loading} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm resize-none h-24" />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-gray-700">Estado en el Sistema</label>
                        <select name="isActive" value={formData.isActive.toString()} onChange={handleChange} disabled={loading} className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm">
                            <option value="true">Activa (Visible)</option>
                            <option value="false">Suspendida (Oculta)</option>
                        </select>
                    </div>

                    <div className="pt-4 flex justify-end gap-3 border-t border-gray-50 mt-6">
                        <button type="button" onClick={onClose} disabled={loading} className="px-5 py-2.5 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-xl">Cancelar</button>
                        <button type="submit" disabled={loading} className="flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white rounded-xl shadow-md active:scale-95 bg-blue-600 hover:bg-blue-700">
                            {loading ? <><Loader2 className="animate-spin h-4 w-4" /> Guardando...</> : 'Guardar Cambios'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};