import { useState, type ChangeEvent, type FormEvent } from 'react';
import { X, Loader2, PackagePlus, CalendarClock } from 'lucide-react';
import type { ProductCreateRequest } from '../../types/product.types';
import type { CategoryResponse } from '../../types/category.types'; 
import { Alert } from '../ui/Alert'; 
import { Input } from '../ui/Input'; 

interface CreateProductModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: ProductCreateRequest) => Promise<boolean>;
    categories: CategoryResponse[]; 
    loading: boolean;
    errorMsg: string | null;
}

export const CreateProductModal = ({ isOpen, onClose, onSave, categories, loading, errorMsg }: CreateProductModalProps) => {
    
    const [formData, setFormData] = useState<ProductCreateRequest>({
        name: '',
        description: '',
        categoryId: 0,
        stock: 0,
        expirationDate: '' 
    });

    if (!isOpen) return null;

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        
        if (name === 'stock' && Number(value) === 0) {
            setFormData({ 
                ...formData, 
                stock: 0,
                expirationDate: '' 
            });
            return;
        }

        setFormData({ 
            ...formData, 
            [name]: name === 'categoryId' || name === 'stock' ? Number(value) : value 
        });
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (formData.categoryId === 0) return; 

        const dataToSave = { ...formData };
        if (dataToSave.stock === 0) {
            delete dataToSave.expirationDate;
        }

        const success = await onSave(dataToSave);
        if (success) {
            setFormData({ name: '', description: '', categoryId: 0, stock: 0, expirationDate: '' }); 
            onClose();
        }
    };

    const brandBg = "bg-[#c9707e] hover:bg-[#b05f6b]";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-300">
                
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                        <PackagePlus className="text-[#c9707e] h-5 w-5" />
                        <h2 className="text-xl font-extrabold text-gray-900">Nuevo Producto</h2>
                    </div>
                    <button onClick={onClose} disabled={loading} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto custom-scrollbar">
                    {errorMsg && <Alert type="error" message={errorMsg} />}

                    <Input label="Nombre del Producto" name="name" type="text" required value={formData.name} onChange={handleChange} disabled={loading} placeholder="Ej. Serum Vitamina C" />

                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-gray-700">Categoría</label>
                        <select 
                            name="categoryId" 
                            required 
                            value={formData.categoryId} 
                            onChange={handleChange} 
                            disabled={loading}
                            className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#c9707e]/20 text-sm"
                        >
                            <option value={0} disabled>Seleccione una categoría...</option>
                            {categories.filter(c => c.isActive).map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-gray-700">Descripción (Opcional)</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} disabled={loading} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c9707e]/20 outline-none text-sm resize-none h-20" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input 
                            label="Stock Inicial" 
                            name="stock" 
                            type="number" 
                            min="0" 
                            required 
                            value={formData.stock} 
                            onChange={handleChange} 
                            disabled={loading} 
                        />

                        {formData.stock > 0 && (
                            <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                                <label className="flex items-center gap-1.5 text-sm font-bold text-orange-600">
                                    <CalendarClock size={16} /> Vencimiento <span className="text-red-500">*</span>
                                </label>
                                <input 
                                    type="date"
                                    name="expirationDate"
                                    required={formData.stock > 0} 
                                    value={formData.expirationDate || ''}
                                    onChange={handleChange}
                                    disabled={loading}
                                    min={new Date().toISOString().split('T')[0]} 
                                    className="w-full p-3 bg-orange-50/50 border border-orange-200 text-orange-800 rounded-xl outline-none focus:ring-2 focus:ring-orange-500/30 text-sm font-medium"
                                />
                            </div>
                        )}
                    </div>

                    <div className="pt-4 flex justify-end gap-3 border-t border-gray-50 mt-6">
                        <button type="button" onClick={onClose} disabled={loading} className="px-5 py-2.5 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-xl">Cancelar</button>
                        <button type="submit" disabled={loading || formData.categoryId === 0} className={`flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white rounded-xl shadow-md active:scale-95 ${brandBg}`}>
                            {loading ? <><Loader2 className="animate-spin h-4 w-4" /> Guardando...</> : 'Crear Producto'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};