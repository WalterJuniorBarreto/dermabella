import { useState, useEffect } from 'react';
import { X, Loader2, PackageSearch, ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { inventoryService } from '../../services/inventory.service';
import type { TransactionResponse } from '../../types/inventory.types';

interface InventoryDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    date: string | null;
}

export const InventoryDetailsModal = ({ isOpen, onClose, date }: InventoryDetailsModalProps) => {
    const [details, setDetails] = useState<TransactionResponse[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen && date) {
            const fetchDetails = async () => {
                setLoading(true);
                try {
                    const data = await inventoryService.getTransactionDetails(date, 0, 50);
                    setDetails(data.content);
                } catch{
                    setError('No se pudieron cargar los detalles.');
                } finally {
                    setLoading(false);
                }
            };
            fetchDetails();
        }
    }, [isOpen, date]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-300">
                
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-white rounded-lg shadow-sm border border-gray-100">
                            <PackageSearch className="text-[#c9707e]" size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-extrabold text-gray-900">
                                Movimientos del Día
                            </h2>
                            <p className="text-sm font-bold text-[#c9707e]">Fecha: {date}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-gray-400 hover:bg-gray-200 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* TABLA DE DETALLES */}
                <div className="p-6 overflow-y-auto custom-scrollbar flex-1 bg-white">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-16">
                            <Loader2 className="animate-spin h-8 w-8 mb-4 text-[#c9707e]" />
                            <p className="text-gray-500 font-medium">Cargando movimientos...</p>
                        </div>
                    ) : error ? (
                        <div className="text-center py-8 text-red-500 font-bold bg-red-50 rounded-xl">{error}</div>
                    ) : (
                        <div className="overflow-x-auto border border-gray-100 rounded-xl">
                            <table className="w-full text-left border-collapse whitespace-nowrap">
                                <thead className="bg-gray-50/80 border-b border-gray-100">
                                    <tr>
                                        <th className="px-4 py-3 text-xs font-extrabold text-gray-400 uppercase">Hora</th>
                                        <th className="px-4 py-3 text-xs font-extrabold text-gray-400 uppercase">Tipo</th>
                                        <th className="px-4 py-3 text-xs font-extrabold text-gray-400 uppercase">Producto</th>
                                        <th className="px-4 py-3 text-xs font-extrabold text-gray-400 uppercase">Concepto / Razón</th>
                                        <th className="px-4 py-3 text-xs font-extrabold text-gray-400 uppercase text-center">Cant.</th>
                                        <th className="px-4 py-3 text-xs font-extrabold text-gray-400 uppercase text-center">Stock Final</th>
                                        <th className="px-4 py-3 text-xs font-extrabold text-gray-400 uppercase">Usuario</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {details.map((tx) => {
                                        const isIngreso = tx.type === 'INGRESO';
                                        const badgeColor = isIngreso ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700';
                                        const textColor = isIngreso ? 'text-green-600' : 'text-red-600';
                                        const Icon = isIngreso ? ArrowDownRight : ArrowUpRight;

                                        return (
                                            <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-4 py-3 text-sm text-gray-500 font-medium">
                                                    {tx.transactionDate.split(' ')[1]}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-1.5">
                                                        <Icon size={16} className={textColor} strokeWidth={3} />
                                                        <span className={`text-xs font-black uppercase ${textColor}`}>{tx.type}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 font-bold text-gray-900 text-sm">
                                                    {tx.productName}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <p className="text-xs font-bold uppercase text-gray-700">{tx.concept}</p>
                                                    {tx.comment && <p className="text-xs text-gray-400 italic mt-0.5 max-w-50 truncate" title={tx.comment}>"{tx.comment}"</p>}
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    <span className={`font-black text-sm px-2 py-1 rounded-md ${badgeColor}`}>
                                                        {isIngreso ? '+' : '-'}{tx.quantity}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-center text-sm font-bold text-gray-600">
                                                    {tx.previousStock} ➔ <span className="text-gray-900">{tx.newStock}</span>
                                                </td>
                                                <td className="px-4 py-3 text-xs font-medium text-gray-500 truncate max-w-37.5">
                                                    {tx.userName}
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