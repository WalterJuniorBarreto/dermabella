import { useState } from 'react';
import type { FormEvent } from 'react';
import { X, Loader2, Plus, Trash2, Beaker } from 'lucide-react';
import type { ServiceCategoryResponse, CreateSalonServiceRequest } from '../../types/salon.types';
import { useProductList } from '../../hooks/useProductList';

interface CreateSalonServiceModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: CreateSalonServiceRequest) => Promise<boolean>;
    categories: ServiceCategoryResponse[];
}

export const CreateSalonServiceModal = ({ isOpen, onClose, onSave, categories }: CreateSalonServiceModalProps) => {
    const { products } = useProductList(); // Traemos los productos del inventario
    const [loading, setLoading] = useState(false);

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [categoryId, setCategoryId] = useState<number | ''>('');
    
    const [recipeItems, setRecipeItems] = useState<{ id: string, productId: number | '', qty: number }[]>([]);

    const generateId = () => Math.random().toString(36).substring(2, 9) + Date.now().toString(36);

    if (!isOpen) return null;

    const handleAddRecipeRow = () => {
    setRecipeItems([...recipeItems, { id: generateId(), productId: '', qty: 1 }]);
};

    const handleRemoveRecipeRow = (id: string) => {
        setRecipeItems(recipeItems.filter(item => item.id !== id));
    };

    const handleRecipeChange = (id: string, field: 'productId' | 'qty', value: number | '') => {
        setRecipeItems(recipeItems.map(item => item.id === id ? { ...item, [field]: value } : item));
    };

    // Validaciones
    const isRecipeValid = recipeItems.length > 0 && recipeItems.every(r => r.productId !== '' && r.qty > 0);
    const hasDuplicateProducts = new Set(recipeItems.map(r => r.productId)).size !== recipeItems.length;
    const isFormValid = name.trim() && categoryId && isRecipeValid && !hasDuplicateProducts;

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!isFormValid) return;
        setLoading(true);

        const requestData: CreateSalonServiceRequest = {
            name: name.trim(),
            description: description.trim() || undefined,
            categoryId: Number(categoryId),
            recipeItems: recipeItems.map(r => ({
                productId: Number(r.productId),
                defaultQuantity: r.qty
            }))
        };

        const success = await onSave(requestData);
        if (success) {
            setName(''); setDescription(''); setCategoryId(''); setRecipeItems([]);
            onClose();
        }
        setLoading(false);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[90vh]">
                
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50">
                    <h2 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                        <Beaker className="text-[#c9707e]" /> Nueva Receta de Servicio
                    </h2>
                    <button onClick={onClose} disabled={loading} className="p-2 text-gray-400 hover:bg-gray-200 rounded-full">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">
                    
                    {/* DATOS GENERALES */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-700 uppercase">Nombre del Servicio</label>
                            <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full p-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-[#c9707e]/30 text-sm" placeholder="Ej. Botox Capilar Premium" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-700 uppercase">Categoría</label>
                            <select required value={categoryId} onChange={e => setCategoryId(Number(e.target.value))} className="w-full p-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-[#c9707e]/30 text-sm">
                                <option value="" disabled>Seleccione...</option>
                                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div className="sm:col-span-2 space-y-1">
                            <label className="text-xs font-bold text-gray-700 uppercase">Descripción</label>
                            <textarea rows={2} value={description} onChange={e => setDescription(e.target.value)} className="w-full p-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-[#c9707e]/30 text-sm" placeholder="Detalles del procedimiento..." />
                        </div>
                    </div>

                    {/* CONSTRUCTOR DE RECETA */}
                    <div className="border border-gray-200 rounded-xl overflow-hidden">
                        <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex justify-between items-center">
                            <div>
                                <h3 className="text-sm font-extrabold text-gray-800">Receta Teórica (BOM)</h3>
                                <p className="text-[10px] text-gray-500 uppercase font-bold">Productos que se consumen por defecto</p>
                            </div>
                            <button type="button" onClick={handleAddRecipeRow} className="flex items-center gap-1 text-xs font-bold bg-white border border-gray-200 px-3 py-1.5 rounded-lg text-purple-600 hover:bg-purple-50 shadow-sm transition-all">
                                <Plus size={14} /> Añadir Producto
                            </button>
                        </div>

                        <div className="p-4 bg-white space-y-3">
                            {recipeItems.length === 0 ? (
                                <p className="text-center text-sm text-gray-400 font-medium py-4">Aún no has agregado productos a la receta.</p>
                            ) : (
                                recipeItems.map((item, index) => (
                                    <div key={item.id} className="flex items-center gap-3 animate-in slide-in-from-left-2">
                                        <div className="h-6 w-6 rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-black text-gray-500 shrink-0">{index + 1}</div>
                                        <select required value={item.productId} onChange={e => handleRecipeChange(item.id, 'productId', Number(e.target.value))} className="flex-1 p-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-purple-200">
                                            <option value="" disabled>Seleccionar producto...</option>
                                            {products.filter(p => p.isActive).map(p => (
                                                <option key={p.id} value={p.id}>{p.name}</option>
                                            ))}
                                        </select>
                                        <div className="w-24 shrink-0">
                                            <input type="number" min="1" required value={item.qty} onChange={e => handleRecipeChange(item.id, 'qty', Number(e.target.value))} className="w-full p-2 border rounded-lg text-sm text-center outline-none focus:ring-2 focus:ring-purple-200" placeholder="Cant." />
                                        </div>
                                        <button type="button" onClick={() => handleRemoveRecipeRow(item.id)} className="p-2 text-red-400 hover:bg-red-50 rounded-lg shrink-0 transition-colors"><Trash2 size={16} /></button>
                                    </div>
                                ))
                            )}
                            {hasDuplicateProducts && <p className="text-xs text-red-500 font-bold mt-2">No puedes agregar el mismo producto dos veces. Ajusta la cantidad.</p>}
                        </div>
                    </div>
                </form>

                <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50">
                    <button type="button" onClick={onClose} disabled={loading} className="px-5 py-2 text-sm font-bold text-gray-600 hover:bg-gray-200 rounded-xl">Cancelar</button>
                    <button onClick={handleSubmit} disabled={!isFormValid || loading} className="flex items-center gap-2 px-6 py-2 bg-[#c9707e] hover:bg-[#b05f6b] text-white rounded-xl font-bold text-sm disabled:opacity-50 shadow-md transition-all">
                        {loading ? <Loader2 className="animate-spin h-4 w-4" /> : <Plus size={16} />}
                        Guardar Receta
                    </button>
                </div>
            </div>
        </div>
    );
};