import { useState, useEffect, useCallback } from 'react';
import { X, Loader2, CalendarDays, AlertTriangle, ShieldCheck, Edit2, Check, XCircle } from 'lucide-react';
import { inventoryService } from '../../services/inventory.service';
import type { ProductBatchResponse } from '../../types/inventory.types';

interface ProductBatchesModalProps {
    isOpen: boolean;
    productId: number | null;
    productName: string;
    onClose: () => void;
}

export const ProductBatchesModal = ({ isOpen, productId, productName, onClose }: ProductBatchesModalProps) => {
    const [batches, setBatches] = useState<ProductBatchResponse[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [editingBatchId, setEditingBatchId] = useState<number | null>(null);
    const [editDate, setEditDate] = useState<string>('');
    const [isSavingRecord, setIsSavingRecord] = useState(false);

    const fetchBatches = useCallback(async () => {
        if (!productId) return;
        setLoading(true);
        try {
            const batchesData = await inventoryService.getProductBatches(productId);
            setBatches(batchesData);
        } catch {
            setError("No se pudieron cargar los lotes. Intente nuevamente.");
        } finally {
            setLoading(false);
        }
    }, [productId]);

    useEffect(() => {
        if (isOpen) {
            fetchBatches();
            setEditingBatchId(null); // Reset al abrir
        } else {
            setBatches([]);
        }
    }, [isOpen, productId, fetchBatches]);

    const handleSaveDate = async (batchId: number) => {
        if (!editDate) return;
        setIsSavingRecord(true);
        try {
            await inventoryService.updateBatchDate(batchId, editDate);
            setEditingBatchId(null);
            await fetchBatches();
        } catch {
            alert("Error al actualizar la fecha");
        } finally {
            setIsSavingRecord(false);
        }
    };

    const twoMonthsFromNow = new Date();
    twoMonthsFromNow.setMonth(twoMonthsFromNow.getMonth() + 2);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[85vh]">
                
                <div className="flex items-center justify-between px-6 py-5 bg-orange-50 border-b border-orange-100">
                    <div>
                        <h2 className="text-xl font-black text-orange-800 flex items-center gap-2">
                            <CalendarDays className="text-orange-600" /> Control de Vencimientos
                        </h2>
                        <p className="text-sm font-bold text-orange-600 mt-1">{productName}</p>
                    </div>
                    <button onClick={onClose} className="p-2 text-orange-400 hover:bg-orange-100 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-12">
                            <Loader2 className="animate-spin h-10 w-10 text-orange-500 mb-4" />
                            <p className="text-gray-500 font-bold">Consultando lotes en bodega...</p>
                        </div>
                    ) : error ? (
                        <div className="p-4 bg-red-50 text-red-600 rounded-xl text-center font-bold text-sm">{error}</div>
                    ) : batches.length === 0 ? (
                        <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                            <p className="text-gray-500 font-bold">Este producto no tiene lotes activos en inventario.</p>
                        </div>
                    ) : (
                        <div className="border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-50/80 border-b border-gray-100">
                                    <tr>
                                        <th className="px-4 py-3 text-xs font-extrabold text-gray-400 uppercase">Vencimiento</th>
                                        <th className="px-4 py-3 text-xs font-extrabold text-gray-400 uppercase text-center">Stock Inicial</th>
                                        <th className="px-4 py-3 text-xs font-extrabold text-gray-400 uppercase text-center">Stock Actual</th>
                                        <th className="px-4 py-3 text-xs font-extrabold text-gray-400 uppercase text-right">Estado</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {batches.map((batch) => {
                                        
                                        const batchDate = new Date(batch.expirationDate);
                                        const isUrgent = batchDate <= twoMonthsFromNow;
                                        const isEditing = editingBatchId === batch.id;
                                        
                                        return (
                                            <tr key={batch.id} className={isUrgent ? 'bg-orange-50/30' : 'hover:bg-gray-50'}>
                                                
                                                <td className="px-4 py-3">
                                                    {isEditing ? (
                                                        <div className="flex items-center gap-2">
                                                            <input 
                                                                type="date" 
                                                                value={editDate} 
                                                                onChange={(e) => setEditDate(e.target.value)}
                                                                className="p-1 text-sm border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-orange-500"
                                                            />
                                                            <button onClick={() => handleSaveDate(batch.id)} disabled={isSavingRecord} className="text-green-600 hover:text-green-800"><Check size={18}/></button>
                                                            <button onClick={() => setEditingBatchId(null)} disabled={isSavingRecord} className="text-red-500 hover:text-red-700"><XCircle size={18}/></button>
                                                        </div>
                                                    ) : (
                                                        <div className="flex items-center gap-2 group/edit">
                                                            <span className={`font-bold text-sm ${isUrgent ? 'text-orange-700' : 'text-gray-700'}`}>
                                                                {batch.expirationDate}
                                                            </span>
                                                            <button 
                                                                onClick={() => { setEditingBatchId(batch.id); setEditDate(batch.expirationDate); }}
                                                                className="text-blue-500 bg-blue-50 hover:bg-blue-100 hover:text-blue-700 transition-all p-1.5 rounded-md flex items-center justify-center"
                                                                title="Editar Fecha"
                                                            >
                                                                <Edit2 size={14} />
                                                            </button>
                                                        </div>
                                                    )}
                                                </td>
                                                
                                                <td className="px-4 py-3 text-center text-gray-400 text-sm font-medium">{batch.initialQuantity} un.</td>
                                                <td className="px-4 py-3 text-center">
                                                    <span className="font-black text-gray-900 bg-gray-100 px-3 py-1 rounded-lg text-sm">{batch.currentQuantity} un.</span>
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    {isUrgent ? (
                                                        <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-orange-600 bg-orange-100 px-2 py-1 rounded-md">
                                                            <AlertTriangle size={12} /> Próximo uso
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-green-600 bg-green-50 px-2 py-1 rounded-md">
                                                            <ShieldCheck size={12} /> En reserva
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};