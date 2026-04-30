import { useState, useEffect, type ChangeEvent, type FormEvent } from 'react';
import { X, Loader2, Edit3 } from 'lucide-react';
import type { ProductResponse, ProductUpdateRequest } from '../../types/product.types';
import type { CategoryResponse } from '../../types/category.types';
import { Alert } from '../ui/Alert'; 
import { Input } from '../ui/Input'; 

interface EditProductModalProps {
    product: ProductResponse | null;
    categories: CategoryResponse[];
    onClose: () => void;
    onUpdate: (id: number, data: ProductUpdateRequest) => Promise<boolean>;
    loading: boolean;
    errorMsg: string | null;
}

export const EditProductModal = ({ product, categories, onClose, onUpdate, loading, errorMsg }: EditProductModalProps) => {
    const [formData, setFormData] = useState<ProductUpdateRequest>({
        name: '',
        description: '',
        categoryId: 0,
        isActive: true
    });

    useEffect(() => {
        if (product) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setFormData({
                name: product.name,
                description: product.description || '',
                categoryId: product.categoryId,
                isActive: product.isActive
            });
        }
    }, [product]);

    if (!product) return null;

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        let finalValue: string | number | boolean = value;
        if (name === 'categoryId') finalValue = Number(value);
        if (name === 'isActive') finalValue = value === 'true';
        
        setFormData({ ...formData, [name]: finalValue });
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const success = await onUpdate(product.id, formData);
        if (success) onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                        <Edit3 className="text-blue-500 h-5 w-5" />
                        <h2 className="text-xl font-extrabold text-gray-900">Editar Producto</h2>
                    </div>
                    <button onClick={onClose} disabled={loading} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    {errorMsg && <Alert type="error" message={errorMsg} />}

                    <Input label="Nombre del Producto" name="name" type="text" required value={formData.name} onChange={handleChange} disabled={loading} />

                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-gray-700">Categoría</label>
                        <select name="categoryId" required value={formData.categoryId} onChange={handleChange} disabled={loading} className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 text-sm">
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.id} disabled={!cat.isActive && cat.id !== product.categoryId}>
                                    {cat.name} {!cat.isActive && '(Inactiva)'}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-gray-700">Descripción</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} disabled={loading} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none text-sm resize-none h-20" />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-gray-700">Estado en Catálogo</label>
                        <select name="isActive" value={formData.isActive.toString()} onChange={handleChange} disabled={loading} className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 text-sm">
                            <option value="true">Visible</option>
                            <option value="false">Suspendido (Oculto)</option>
                        </select>
                    </div>

                    <div className="pt-4 flex justify-end gap-3 border-t border-gray-50 mt-6">
                        <button type="button" onClick={onClose} disabled={loading} className="px-5 py-2.5 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-xl">Cancelar</button>
                        <button type="submit" disabled={loading} className="flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white rounded-xl bg-blue-600 hover:bg-blue-700 shadow-md active:scale-95">
                            {loading ? <><Loader2 className="animate-spin h-4 w-4" /> Guardando...</> : 'Guardar Cambios'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};