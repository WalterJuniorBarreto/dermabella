import { useState, useEffect} from 'react';
import type { FormEvent } from 'react';
import { X, Loader2, Plus, Trash2, Beaker } from 'lucide-react';
import api from '../../api/axios';
import { salonService } from '../../services/salon.service';
import type { SalonServiceResponse, ServiceCategoryResponse } from '../../types/salon.types';
import type { ProductResponse } from '../../types/product.types';
import { isAxiosError } from 'axios';

interface EditSalonServiceModalProps {
    isOpen: boolean;
    service: SalonServiceResponse | null;
    categories: ServiceCategoryResponse[];
    onClose: () => void;
    onSuccess: () => void;
}

interface RecipeItemState {
    productId: number;
    productName: string;
    defaultQuantity: number;
}

export const EditSalonServiceModal = ({ isOpen, service, categories, onClose, onSuccess }: EditSalonServiceModalProps) => {
    const [isSaving, setIsSaving] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const [name, setName] = useState('');
    const [categoryId, setCategoryId] = useState<number>(0);
    const [description, setDescription] = useState('');
    const [recipeItems, setRecipeItems] = useState<RecipeItemState[]>([]);

    const [products, setProducts] = useState<ProductResponse[]>([]);
    const [loadingProducts, setLoadingProducts] = useState(false);
    const [selectedProductId, setSelectedProductId] = useState<number>(0);
    const [itemQuantity, setItemQuantity] = useState<number | ''>('');

    useEffect(() => {
        if (isOpen && service) {
            setName(service.name);
            setCategoryId(service.categoryId);
            setDescription(service.description || '');
            setRecipeItems(service.recipeItems.map(item => ({
                productId: item.productId,
                productName: item.productName,
                defaultQuantity: item.defaultQuantity
            })));
        }
    }, [isOpen, service]);

    useEffect(() => {
        if (isOpen) {
            const fetchProducts = async () => {
                setLoadingProducts(true);
                try {
                    const response = await api.get('/products?page=0&size=1000');
                    setProducts(response.data.content || []);
                } catch (error) {
                    console.error("Error al cargar productos", error);
                } finally {
                    setLoadingProducts(false);
                }
            };
            fetchProducts();
        }
    }, [isOpen]);

    if (!isOpen || !service) return null;

    const handleAddRecipeItem = () => {
        if (selectedProductId === 0 || !itemQuantity || itemQuantity <= 0) return;

        const product = products.find(p => p.id === selectedProductId);
        if (!product) return;

        const existingItemIndex = recipeItems.findIndex(item => item.productId === selectedProductId);
        
        if (existingItemIndex >= 0) {
            const newRecipe = [...recipeItems];
            newRecipe[existingItemIndex].defaultQuantity += Number(itemQuantity);
            setRecipeItems(newRecipe);
        } else {
            setRecipeItems([...recipeItems, {
                productId: product.id,
                productName: product.name,
                defaultQuantity: Number(itemQuantity)
            }]);
        }

        setSelectedProductId(0);
        setItemQuantity('');
    };

    const handleRemoveRecipeItem = (productId: number) => {
        setRecipeItems(recipeItems.filter(item => item.productId !== productId));
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (categoryId === 0) {
            setErrorMsg("Debes seleccionar una categoría.");
            return;
        }

        setIsSaving(true);
        setErrorMsg(null);
        try {
            await salonService.updateSalonService(service.id, {
                name,
                categoryId,
                description,
                recipeItems: recipeItems.map(item => ({
                    productId: item.productId,
                    defaultQuantity: item.defaultQuantity
                }))
            });
            onSuccess(); 
            onClose();  
        } catch (err: unknown) {
            if (isAxiosError(err)) {
                const mensajeReal = err.response?.data?.message || err.response?.data?.detail || err.response?.data?.error;
                setErrorMsg(mensajeReal || 'Error al actualizar el servicio.');
            } else {
                setErrorMsg('Error interno al procesar la solicitud.');
            }
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl animate-in zoom-in-95 duration-300">
                
                <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50">
                    <div className="flex items-center gap-2">
                        <Beaker className="text-[#c9707e]" size={20} />
                        <h2 className="font-extrabold text-gray-900 text-lg">Editar Receta de Servicio</h2>
                    </div>
                    <button onClick={onClose} disabled={isSaving} className="text-gray-400 hover:bg-white rounded-full p-2"><X size={20}/></button>
                </div>

                <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
                    <form id="edit-service-form" onSubmit={handleSubmit} className="space-y-6">
                        {errorMsg && <div className="p-3 bg-red-50 text-red-600 text-sm font-bold rounded-lg border border-red-100">{errorMsg}</div>}
                        
                        {/* DATOS BÁSICOS */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-700 uppercase">Nombre del Servicio</label>
                                <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#c9707e]/30 text-sm" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-700 uppercase">Categoría</label>
                                <select value={categoryId} onChange={e => setCategoryId(Number(e.target.value))} className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#c9707e]/30 text-sm cursor-pointer">
                                    <option value={0} disabled>Seleccionar...</option>
                                    {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-700 uppercase">Descripción</label>
                            <textarea rows={2} value={description} onChange={e => setDescription(e.target.value)} className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#c9707e]/30 text-sm resize-none" />
                        </div>

                        {/* SECCIÓN DE LA RECETA */}
                        <div className="border border-gray-200 rounded-xl p-4 bg-gray-50/50">
                            <h3 className="text-sm font-extrabold text-gray-900 mb-4 uppercase tracking-wider flex items-center gap-2">
                                <Beaker size={16} className="text-[#c9707e]" /> Insumos / Productos a Descontar
                            </h3>
                            
                            <div className="flex flex-col sm:flex-row gap-2 mb-4">
                                <select 
                                    value={selectedProductId} 
                                    onChange={e => setSelectedProductId(Number(e.target.value))} 
                                    className="flex-1 p-2.5 bg-white border border-gray-200 rounded-lg outline-none text-sm"
                                    disabled={loadingProducts}
                                >
                                    <option value={0}>Seleccionar producto del inventario...</option>
                                    {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}
                                </select>
                                <input 
                                    type="number" 
                                    min="0.1" 
                                    step="any"
                                    placeholder="Cant." 
                                    value={itemQuantity} 
                                    onChange={e => setItemQuantity(Number(e.target.value) || '')} 
                                    className="w-full sm:w-24 p-2.5 bg-white border border-gray-200 rounded-lg outline-none text-sm"
                                />
                                <button 
                                    type="button" 
                                    onClick={handleAddRecipeItem}
                                    disabled={selectedProductId === 0 || !itemQuantity}
                                    className="px-4 py-2.5 bg-gray-900 text-white rounded-lg font-bold text-sm disabled:opacity-50 hover:bg-gray-800 transition-colors flex items-center justify-center gap-1"
                                >
                                    <Plus size={16} /> Agregar
                                </button>
                            </div>

                            {/* LISTA DE RECETA */}
                            {recipeItems.length === 0 ? (
                                <div className="text-center py-6 text-gray-400 text-sm font-medium border-2 border-dashed border-gray-200 rounded-lg">
                                    No hay insumos asignados a este servicio.
                                </div>
                            ) : (
                                <ul className="space-y-2">
                                    {recipeItems.map(item => (
                                        <li key={item.productId} className="flex justify-between items-center bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                                            <span className="text-sm font-bold text-gray-700">{item.productName}</span>
                                            <div className="flex items-center gap-4">
                                                <span className="text-sm font-black text-[#c9707e]">{item.defaultQuantity} unid.</span>
                                                <button type="button" onClick={() => handleRemoveRecipeItem(item.productId)} className="text-gray-400 hover:text-red-500 transition-colors">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </form>
                </div>

                <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 rounded-b-2xl">
                    <button type="button" onClick={onClose} disabled={isSaving} className="px-5 py-2.5 text-sm font-bold text-gray-500 hover:bg-gray-200 rounded-xl transition-colors">
                        Cancelar
                    </button>
                    <button type="submit" form="edit-service-form" disabled={isSaving || !name.trim() || categoryId === 0} className="flex items-center gap-2 px-6 py-2.5 bg-[#c9707e] text-white rounded-xl font-bold text-sm hover:bg-[#b05f6b] disabled:opacity-50 active:scale-95 shadow-md">
                        {isSaving ? <Loader2 className="animate-spin h-4 w-4" /> : null} Guardar Cambios
                    </button>
                </div>

            </div>
        </div>
    );
};