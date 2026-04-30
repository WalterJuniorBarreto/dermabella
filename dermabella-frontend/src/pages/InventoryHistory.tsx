import { useState } from 'react';
import { Archive, ChevronLeft, ChevronRight, Loader2, ArrowDownRight, ArrowUpRight, Calendar, Filter } from 'lucide-react';
import { useInventorySummary } from '../hooks/useInventorySummary';
import { InventoryDetailsModal } from '../components/inventory/InventoryDetailsModal';

export default function InventoryHistory() {
    const { 
        summaries, loading, error, currentPage, totalPages, goToPage,
        quickFilter, setQuickFilter, specificDate, setSpecificDate // 👈 Extraemos estos
    } = useInventorySummary();
    const [selectedDate, setSelectedDate] = useState<string | null>(null);

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            
            {/* CABECERA Y CONTROLES */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2">
                        <Archive className="text-[#c9707e]" /> Historial de Movimientos
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">Resumen consolidado diario de almacén.</p>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
                    
                    {/* FILTRO RÁPIDO */}
                    <div className="relative w-full sm:w-48">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-[#c9707e]" size={16} />
                        <select
                            value={quickFilter}
                            onChange={(e) => {
                                setQuickFilter(e.target.value);
                                setSpecificDate(''); 
                            }}
                            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c9707e]/20 outline-none text-sm shadow-sm cursor-pointer font-medium text-gray-700"
                        >
                            <option value="ALL">Todo el historial</option>
                            <option value="LAST_7_DAYS">Últimos 7 días</option>
                            <option value="LAST_30_DAYS">Últimos 30 días</option>
                            <option value="THIS_MONTH">Este mes</option>
                        </select>
                    </div>

                    <span className="text-gray-300 font-bold hidden sm:block">- o -</span>

                    <div className="relative w-full sm:w-48">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                            type="date"
                            value={specificDate}
                            onChange={(e) => {
                                setSpecificDate(e.target.value);
                                setQuickFilter('ALL'); 
                            }}
                            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c9707e]/20 outline-none text-sm shadow-sm cursor-pointer text-gray-700"
                        />
                    </div>
                </div>
            </div>

            {error && <div className="p-4 bg-red-50 text-red-600 rounded-xl font-bold border border-red-100">{error}</div>}

            {/* LA TABLA */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50/80 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest">Fecha</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest text-center">Registros</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest text-center">Ingresos (Unid.)</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest text-center">Egresos (Unid.)</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest text-right">Auditoría</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-16 text-center">
                                        <Loader2 className="animate-spin mx-auto h-8 w-8 mb-4 text-[#c9707e]" />
                                        <p className="text-sm font-medium text-gray-400">Calculando movimientos...</p>
                                    </td>
                                </tr>
                            ) : summaries.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500 text-sm font-medium">No hay movimientos en este periodo.</td>
                                </tr>
                            ) : summaries.map((summary, idx) => (
                                <tr key={`${summary.date}-${idx}`} className="hover:bg-gray-50 transition-colors group">
                                    <td className="px-6 py-4">
                                        <span className="font-extrabold text-gray-900">{summary.date}</span>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span className="text-sm font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-lg">
                                            {summary.totalTransactions} movs.
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center gap-1.5 text-green-600">
                                            <ArrowDownRight size={16} strokeWidth={3} />
                                            <span className="font-black text-lg">+{summary.totalIngresos}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center gap-1.5 text-red-600">
                                            <ArrowUpRight size={16} strokeWidth={3} />
                                            <span className="font-black text-lg">-{summary.totalEgresos}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button 
                                            onClick={() => setSelectedDate(summary.date)}
                                            className="px-4 py-2 rounded-lg text-xs font-bold transition-all bg-gray-50 text-gray-600 hover:bg-[#c9707e] hover:text-white"
                                        >
                                            Ver Detalles
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {!loading && totalPages > 1 && (
                    <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/30">
                        <span className="text-xs text-gray-500 font-medium">Página <span className="font-bold text-gray-900">{currentPage + 1}</span> de <span className="font-bold text-gray-900">{totalPages}</span></span>
                        <div className="flex gap-2">
                            <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 0} className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-50 transition-all"><ChevronLeft size={16} /></button>
                            <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages - 1} className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-50 transition-all"><ChevronRight size={16} /></button>
                        </div>
                    </div>
                )}
            </div>

            <InventoryDetailsModal 
                isOpen={!!selectedDate} 
                onClose={() => setSelectedDate(null)} 
                date={selectedDate} 
            />
        </div>
    );
}