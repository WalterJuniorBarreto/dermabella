import { useState } from 'react';
import { ClipboardCheck, Loader2, Calendar, Filter, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { useExecutionSummary } from '../hooks/useExecutionSummary';
import { ExecutionDetailsModal } from '../components/salon/ExecutionDetailsModal'; 

export default function ServiceExecutionsHistoryPage() {
    const { 
        summaries, loading, error, currentPage, totalPages, goToPage,
        quickFilter, setQuickFilter, specificDate, setSpecificDate
    } = useExecutionSummary();

    const [selectedDate, setSelectedDate] = useState<string | null>(null);

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* CABECERA Y FILTROS */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2">
                        <ClipboardCheck className="text-[#c9707e]" /> Historial de Atenciones
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">Resumen diario de servicios realizados y consumos en cabina.</p>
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

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-150">
                        <thead className="bg-gray-50/80 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest">Fecha</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest text-center">Total Servicios</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest text-center">Insumos Consumidos</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest text-right">Acción</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                <tr><td colSpan={4} className="px-6 py-16 text-center"><Loader2 className="animate-spin mx-auto h-8 w-8 mb-4 text-[#c9707e]" /></td></tr>
                            ) : summaries.length === 0 ? (
                                <tr><td colSpan={4} className="px-6 py-12 text-center text-gray-500 font-medium text-sm">No se encontraron atenciones en este periodo.</td></tr>
                            ) : summaries.map((summary, idx) => (
                                <tr key={`${summary.date}-${idx}`} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2 text-gray-900 font-extrabold">
                                            <Calendar size={16} className="text-[#c9707e]" />
                                            {summary.date}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-lg text-xs font-bold">
                                            {summary.totalTickets} tickets
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span className="px-3 py-1 bg-orange-50 text-orange-700 rounded-lg text-xs font-bold">
                                            {summary.totalInsumosConsumidos} insumos descontados
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button 
                                            onClick={() => setSelectedDate(summary.date)}
                                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-100 text-gray-700 hover:bg-[#c9707e] hover:text-white rounded-xl text-xs font-bold transition-all shadow-sm"
                                        >
                                            <Eye size={14} /> Ver Servicios
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* PAGINACIÓN */}
                {!loading && totalPages > 1 && (
                    <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/30">
                        <span className="text-xs text-gray-500 font-medium">Página <span className="font-bold text-gray-900">{currentPage + 1}</span> de <span className="font-bold text-gray-900">{totalPages}</span></span>
                        <div className="flex gap-2">
                            <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 0} className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-50"><ChevronLeft size={16} /></button>
                            <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages - 1} className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-50"><ChevronRight size={16} /></button>
                        </div>
                    </div>
                )}
            </div>

          <ExecutionDetailsModal 
                isOpen={!!selectedDate} 
                date={selectedDate} 
                onClose={() => setSelectedDate(null)} 
            />
        </div>
    );
}