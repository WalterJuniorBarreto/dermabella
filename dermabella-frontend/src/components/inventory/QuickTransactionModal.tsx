import { useState} from 'react';
import type { FormEvent } from 'react'; 
import { X, Loader2, ArrowDownRight, ArrowUpRight } from 'lucide-react';
import type { ProductResponse } from '../../types/product.types';
import type { TransactionType, TransactionConcept } from '../../types/inventory.types';
import { useInventoryBatch } from '../../hooks/useInventoryBatch';
import { Alert } from '../ui/Alert';
import { CalendarClock } from 'lucide-react';

interface QuickTransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
    product: ProductResponse | null;
    type: TransactionType | null;
    onSuccess: () => void; 
}

const CONCEPTS_BY_TYPE: Record<'INGRESO' | 'EGRESO', { value: TransactionConcept, label: string }[]> = {
    INGRESO: [
        { value: 'COMPRA_PROVEEDOR', label: 'Compra a Proveedor' },
        { value: 'AJUSTE_INVENTARIO_POSITIVO', label: 'Ajuste de Inventario (+)' },
        { value: 'OTROS', label: 'Otros' }
    ],
    EGRESO: [
        { value: 'USO_SERVICIO_LOCAL', label: 'Uso en Servicio / Tratamiento' },
        { value: 'MERMA_PERDIDA', label: 'Merma / Rotura' },
        { value: 'CADUCIDAD', label: 'Vencimiento' },
        { value: 'AJUSTE_INVENTARIO_NEGATIVO', label: 'Ajuste de Inventario (-)' },
        { value: 'OTROS', label: 'Otros' }
    ]
};



export const QuickTransactionModal = ({ isOpen, onClose, product, type, onSuccess }: QuickTransactionModalProps) => { 
    const [quantity, setQuantity] = useState<number | ''>('');
    const [concept, setConcept] = useState<TransactionConcept | ''>('');
    const [comment, setComment] = useState('');   
    const [expirationDate, setExpirationDate] = useState('');
    
    const resetForm = () => {
        setQuantity('');
        setConcept('');
        setComment('');
        setExpirationDate(''); 
    };

    const { submitBatch, isSaving, saveError, setSaveError } = useInventoryBatch(() => {
        onSuccess();
        resetForm();
        onClose(); 
    });

    const handleClose = () => {
        resetForm();
        setSaveError(null); 
        onClose();
    };
  

    if (!isOpen || !product || !type) return null;
    const isIngreso = type === 'INGRESO';
    const themeColor = isIngreso ? 'text-green-600' : 'text-red-600';
    const bgHeader = isIngreso ? 'bg-green-50' : 'bg-red-50';
    const btnColor = isIngreso ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700';
    const Icon = isIngreso ? ArrowDownRight : ArrowUpRight;

    const isCommentRequired = false;
   
    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        
        if (!quantity || !concept) return;
       
        if (isIngreso && !expirationDate) {
            setSaveError("Debe especificar la fecha de vencimiento del nuevo lote.");
            return;
        }

        await submitBatch({
            type: type,
            items: [{
                productId: product.id,
                quantity: Number(quantity),
                concept: concept as TransactionConcept,
                comment: comment.trim() || undefined,
                expirationDate: isIngreso ? expirationDate : undefined 
            }]
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-300">
                
                <div className={`flex items-center justify-between px-6 py-4 border-b border-gray-100 ${bgHeader}`}>
                    <div className="flex items-center gap-3">
                        <Icon className={themeColor} size={24} strokeWidth={3} />
                        <div>
                            <h2 className={`text-lg font-extrabold ${themeColor}`}>Registrar {type}</h2>
                            <p className="text-xs font-bold text-gray-600 truncate max-w-50">{product.name}</p>
                        </div>
                    </div>
                    <button onClick={handleClose} disabled={isSaving} className="p-2 text-gray-400 hover:bg-white rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {saveError && (
                        <div className="relative">
                            <Alert type="error" message={saveError} />
                            <button type="button" onClick={() => setSaveError(null)} className="absolute top-2 right-2 text-red-500 hover:text-red-700">
                                <X size={16} />
                            </button>
                        </div>
                    )}

                    <div className="flex items-center justify-between bg-gray-50 p-3 rounded-xl border border-gray-100">
                        <span className="text-sm font-bold text-gray-500">Stock Actual:</span>
                        <span className="text-lg font-black text-gray-900">{product.stock} un.</span>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-xs font-bold text-gray-700 uppercase">Cantidad a mover</label>
                        <input type="number" min="1" max={!isIngreso ? product.stock : undefined} required value={quantity} onChange={e => setQuantity(Number(e.target.value) || '')} disabled={isSaving} className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-gray-200 text-sm" placeholder="Ej. 5" />
                    </div>
                    {isIngreso && (
                        <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                            <label className="flex items-center gap-1.5 text-xs font-bold text-orange-600 uppercase">
                                <CalendarClock size={16} /> Vencimiento del nuevo Lote <span className="text-red-500">*</span>
                            </label>
                            <input 
                                type="date"
                                required={isIngreso}
                                value={expirationDate}
                                onChange={e => setExpirationDate(e.target.value)}
                                disabled={isSaving}
                                min={new Date().toISOString().split('T')[0]} // No permite fechas pasadas
                                className="w-full p-3 bg-orange-50/50 border border-orange-200 text-orange-800 rounded-xl outline-none focus:ring-2 focus:ring-orange-500/30 text-sm font-medium"
                            />
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="block text-xs font-bold text-gray-700 uppercase">Concepto / Razón</label>
                        <select required value={concept} onChange={e => setConcept(e.target.value as TransactionConcept)} disabled={isSaving} className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-gray-200 text-sm">
                            <option value="" disabled>Seleccione...</option>
                            {CONCEPTS_BY_TYPE[type].map(c => (
                                <option key={c.value} value={c.value}>{c.label}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-xs font-bold text-gray-700 uppercase">
                            Comentario {isCommentRequired ? <span className="text-red-500">* (Obligatorio)</span> : <span className="text-gray-400 font-normal">(Opcional)</span>}
                        </label>
                        <input 
                            type="text" 
                            value={comment} 
                            onChange={e => setComment(e.target.value)} 
                            disabled={isSaving} 
                            required={isCommentRequired}
                            className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-gray-200 text-sm" 
                            placeholder={isCommentRequired ? "Escribe un detalle (Ej: N° Factura, Razón)..." : "Detalles adicionales..."} 
                        />
                    </div>

                    <div className="pt-4 flex justify-end gap-3 border-t border-gray-50 mt-6">
                        <button type="button" onClick={handleClose} disabled={isSaving} className="px-5 py-2.5 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-xl">Cancelar</button>
                        <button 
                            type="submit" 
                            disabled={isSaving || !quantity || !concept}
                            className={`flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white rounded-xl shadow-md active:scale-95 ${btnColor}`}
                        >
                            {isSaving ? <><Loader2 className="animate-spin h-4 w-4" /> Guardando...</> : 'Guardar Movimiento'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};