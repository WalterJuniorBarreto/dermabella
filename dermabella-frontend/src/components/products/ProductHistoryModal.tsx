import { useEffect } from 'react';
import { X, Loader2, ClipboardList, ArrowDownRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useProductHistory } from '../../hooks/useProductHistory';

interface ProductHistoryModalProps {
    isOpen: boolean;
    productId: number | null;
    productName: string;
    onClose: () => void;
}

export const ProductHistoryModal = ({ isOpen, productId, productName, onClose }: ProductHistoryModalProps) => {
    const { history, loadingHistory, historyError, historyCurrentPage, historyTotalPages, fetchHistory, clearHistory } = useProductHistory();

    useEffect(() => {
        if (isOpen && productId) {
            fetchHistory(productId, 0);
        } else {
            clearHistory();
        }
    }, [isOpen, productId, fetchHistory, clearHistory]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-300">
                
                {/* CABECERA */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-white rounded-lg shadow-sm">
                            <ClipboardList className="text-[#c9707e]" size={24} />
                        </div>
                        <div>
                            <h2 className="text-lg font-extrabold text-gray-900">Kardex de Producto</h2>
                            <p className="text-sm font-bold text-[#c9707e]">{productName}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-gray-400 hover:bg-gray-200 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* CONTENIDO (TABLA) */}
                <div className="p-6 overflow-y-auto custom-scrollbar flex-1 bg-white">
                    {loadingHistory ? (
                        <div className="flex flex-col items-center justify-center py-16">
                            <Loader2 className="animate-spin h-8 w-8 mb-4 text-[#c9707e]" />
                            <p className="text-gray-500 font-medium">Buscando auditoría...</p>
                        </div>
                    ) : historyError ? (
                        <div className="text-center py-8 text-red-500 font-bold bg-red-50 rounded-xl">{historyError}</div>
                    ) : history.length === 0 ? (
                        <div className="text-center py-12 text-gray-500 font-medium bg-gray-50 rounded-xl border border-dashed border-gray-200">
                            No hay movimientos registrados para este producto.
                        </div>
                    ) : (
                        <div className="border border-gray-100 rounded-xl overflow-x-auto custom-scrollbar">
                            <table className="w-full text-left border-collapse min-w-175">
                                <thead className="bg-gray-50/80 border-b border-gray-100 whitespace-nowrap">
                                    <tr>
                                        <th className="px-4 py-3 text-xs font-extrabold text-gray-400 uppercase">Fecha y Hora</th>
                                        <th className="px-4 py-3 text-xs font-extrabold text-gray-400 uppercase">Tipo</th>
                                        <th className="px-4 py-3 text-xs font-extrabold text-gray-400 uppercase text-center">Cant.</th>
                                        <th className="px-4 py-3 text-xs font-extrabold text-gray-400 uppercase text-center">Stock</th>
                                        <th className="px-4 py-3 text-xs font-extrabold text-gray-400 uppercase">Concepto y Detalle</th>
                                        <th className="px-4 py-3 text-xs font-extrabold text-gray-400 uppercase">Usuario</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {history.map((tx) => {
                                        const isIngreso = tx.type === 'INGRESO';
                                        const themeColor = isIngreso ? 'text-blue-600' : 'text-red-600';
                                        const badgeColor = isIngreso ? 'bg-blue-50 text-blue-700' : 'bg-red-50 text-red-700';
                                        const Icon = isIngreso ? ArrowDownRight : ArrowUpRight;

                                        return (
                                            <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-4 py-3 text-sm font-medium text-gray-600 whitespace-nowrap">
                                                    {tx.transactionDate}
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <div className="flex items-center gap-1.5">
                                                        <Icon size={16} className={themeColor} strokeWidth={3} />
                                                        <span className={`text-xs font-black uppercase ${themeColor}`}>{tx.type}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-center whitespace-nowrap">
                                                    <span className={`font-black text-sm px-2 py-1 rounded-md ${badgeColor}`}>
                                                        {isIngreso ? '+' : '-'}{tx.quantity}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-center text-sm font-bold text-gray-600 whitespace-nowrap">
                                                    {tx.previousStock} ➔ <span className="text-gray-900">{tx.newStock}</span>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <p className="text-xs font-bold uppercase text-gray-700">{tx.concept.replace(/_/g, ' ')}</p>
                                                    {tx.comment && (
                                                        <p className="text-xs text-gray-500 italic mt-1 whitespace-normal wrap-break-word min-w-50 max-w-sm">
                                                            "{tx.comment}"
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-xs font-medium text-gray-500 truncate max-w-30">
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

                {/* PAGINACIÓN DEL MODAL */}
                {!loadingHistory && historyTotalPages > 1 && (
                    <div className="px-6 py-3 border-t border-gray-100 flex items-center justify-between bg-gray-50">
                        <span className="text-xs text-gray-500 font-medium">Página <span className="font-bold text-gray-900">{historyCurrentPage + 1}</span> de <span className="font-bold text-gray-900">{historyTotalPages}</span></span>
                        <div className="flex gap-2">
                            <button onClick={() => fetchHistory(productId!, historyCurrentPage - 1)} disabled={historyCurrentPage === 0} className="p-1.5 rounded-md border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-50"><ChevronLeft size={16} /></button>
                            <button onClick={() => fetchHistory(productId!, historyCurrentPage + 1)} disabled={historyCurrentPage === historyTotalPages - 1} className="p-1.5 rounded-md border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-50"><ChevronRight size={16} /></button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};