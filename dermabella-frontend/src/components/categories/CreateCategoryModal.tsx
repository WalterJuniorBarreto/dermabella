import { useState, type ChangeEvent, type FormEvent } from 'react';
import { X, Loader2, Tags } from 'lucide-react';
import type { CategoryCreateRequest } from '../../types/category.types';
import { Alert } from '../ui/Alert'; 
import { Input } from '../ui/Input'; 

interface CreateCategoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: CategoryCreateRequest) => Promise<boolean>;
    loading: boolean;
    errorMsg: string | null;
}

export const CreateCategoryModal = ({ isOpen, onClose, onSave, loading, errorMsg }: CreateCategoryModalProps) => {
    const [formData, setFormData] = useState<CategoryCreateRequest>({
        name: '',
        description: ''
    });

    if (!isOpen) return null;

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const success = await onSave(formData);
        if (success) {
            setFormData({ name: '', description: '' }); 
            onClose();
        }
    };

    const brandBg = "bg-[#c9707e] hover:bg-[#b05f6b]";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-300">
                
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                        <Tags className="text-[#c9707e] h-5 w-5" />
                        <h2 className="text-xl font-extrabold text-gray-900">Nueva Categoría</h2>
                    </div>
                    <button onClick={onClose} disabled={loading} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors disabled:opacity-50">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    {errorMsg && <Alert type="error" message={errorMsg} />}

                    <div>
                        <Input 
                            label="Nombre de la Categoría" name="name" type="text" 
                            required value={formData.name} onChange={handleChange} 
                            placeholder="Ej. Cremas Faciales" disabled={loading} 
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-gray-700">Descripción (Opcional)</label>
                        <textarea 
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            disabled={loading}
                            placeholder="Breve descripción de los productos..."
                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c9707e]/20 focus:border-[#c9707e] outline-none transition-all text-sm resize-none h-24"
                        />
                    </div>

                    <div className="pt-4 flex items-center justify-end gap-3 border-t border-gray-50 mt-6">
                        <button type="button" onClick={onClose} disabled={loading} className="px-5 py-2.5 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition-all">
                            Cancelar
                        </button>
                        <button type="submit" disabled={loading} className={`flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-70 ${brandBg}`}>
                            {loading ? <><Loader2 className="animate-spin h-4 w-4" /> Guardando...</> : 'Crear Categoría'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};