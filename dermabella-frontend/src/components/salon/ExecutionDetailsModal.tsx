import { useState, useEffect } from 'react';
import { X, Loader2, Sparkles, UserCheck, MonitorSpeaker, CheckCircle2, XCircle, RotateCcw, Clock, MessageSquare } from 'lucide-react';
import { salonService } from '../../services/salon.service';
import type { ServiceExecutionResponse } from '../../types/salon.types';

interface ExecutionDetailsModalProps {
    isOpen: boolean;
    date: string | null;
    onClose: () => void;
}

export const ExecutionDetailsModal = ({ isOpen, date, onClose }: ExecutionDetailsModalProps) => {
    const [executions, setExecutions] = useState<ServiceExecutionResponse[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && date) {
            const fetchDetails = async () => {
                setLoading(true);
                try {
                    const responseData = await salonService.getExecutionsByDate(date);
                    const ticketsArray = Array.isArray(responseData) 
                        ? responseData 
                        : (responseData as unknown as { content?: ServiceExecutionResponse[] }).content || [];
                    
                    setExecutions(ticketsArray);
                } catch (error) {
                    console.error("Error al cargar los detalles del día", error);
                    setExecutions([]);
                } finally {
                    setLoading(false);
                }
            };
            fetchDetails();
        } else {
            setExecutions([]);
        }
    }, [isOpen, date]);

    if (!isOpen || !date) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-gray-50 rounded-3xl shadow-2xl w-full max-w-4xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-300">
                
                {/* CABECERA */}
                <div className="flex items-center justify-between px-8 py-6 bg-white border-b border-gray-100 z-10 shadow-sm">
                    <div>
                        <h2 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                            <Sparkles className="text-[#c9707e]" size={28} /> 
                            Atenciones del {date}
                        </h2>
                        <p className="text-sm font-bold text-gray-500 mt-1">
                            {executions.length} {executions.length === 1 ? 'servicio registrado' : 'servicios registrados'} hoy
                        </p>
                    </div>
                    <button onClick={onClose} className="p-2.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 rounded-full transition-all active:scale-95"><X size={24} /></button>
                </div>

                {/* CUERPO DEL MODAL */}
                <div className="p-6 sm:p-8 overflow-y-auto custom-scrollbar flex-1 space-y-6">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20">
                            <Loader2 className="animate-spin h-12 w-12 text-[#c9707e] mb-4" />
                            <p className="text-gray-500 font-bold">Cargando detalles de los servicios...</p>
                        </div>
                    ) : executions.length === 0 ? (
                        <div className="text-center py-20 px-6 bg-white rounded-3xl border border-dashed border-gray-200 shadow-sm">
                            <p className="text-gray-500 font-bold text-lg">No se encontraron atenciones para este día.</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {executions.map((ticket, index) => (
                                <div key={ticket.id || index} className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100/50 hover:shadow-md transition-shadow">
                                    
                                    {/* ENCABEZADO DEL TICKET */}
                                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-gray-50 pb-6 mb-6">
                                        <div>
                                            <h3 className="font-black text-xl text-gray-900 mb-2">{ticket.salonServiceName}</h3>
                                            <div className="flex items-center gap-2 text-gray-500 font-bold text-sm bg-gray-50 w-max px-3 py-1.5 rounded-lg border border-gray-100">
                                                <Clock size={16} className="text-[#c9707e]" />
                                                {new Date(ticket.executionDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                            </div>
                                        </div>
                                        
                                        <div className="flex flex-col gap-2 bg-gray-50 p-3.5 rounded-2xl border border-gray-100 min-w-50">
                                            <div className="flex items-center gap-2.5 text-sm">
                                                <div className="p-1.5 bg-blue-100 text-blue-600 rounded-lg"><UserCheck size={14} /></div>
                                                <div>
                                                    <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider leading-none">Atendido por</p>
                                                    <p className="font-bold text-gray-900">{ticket.staffName}</p>
                                                </div>
                                            </div>
                                            <div className="h-px bg-gray-200 w-full"></div>
                                            <div className="flex items-center gap-2.5 text-sm">
                                                <div className="p-1.5 bg-purple-100 text-purple-600 rounded-lg"><MonitorSpeaker size={14} /></div>
                                                <div>
                                                    <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider leading-none">Registrado por</p>
                                                    <p className="font-bold text-gray-900">{ticket.registeredBy || 'Sistema'}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* COMENTARIOS */}
                                    {ticket.comments && ticket.comments.trim() !== "" && (
                                        <div className="mb-6 bg-yellow-50/50 border border-yellow-100 p-4 rounded-2xl flex gap-3">
                                            <MessageSquare size={18} className="text-yellow-600 shrink-0 mt-0.5" />
                                            <div>
                                                <p className="text-xs font-black text-yellow-800 uppercase tracking-wider mb-1">Observaciones</p>
                                                <p className="text-sm font-medium text-yellow-900">{ticket.comments}</p>
                                            </div>
                                        </div>
                                    )}

                                    <div>
                                        <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Resumen de Insumos</p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {ticket.consumedItems.map((item, idx) => {
                                                
                                                let bgClass = '';
                                                let iconColor = '';
                                                let textColor = '';
                                                let StatusIcon = XCircle;
                                                let statusText = '';

                                                if (item.status === 'TERMINADO') {
                                                    bgClass = 'bg-red-50/60 border-red-100 shadow-sm';
                                                    iconColor = 'text-red-500';
                                                    textColor = 'text-gray-900 font-bold';
                                                    StatusIcon = CheckCircle2;
                                                    statusText = 'Se acabó';
                                                } else if (item.status === 'EN_USO') {
                                                    bgClass = 'bg-yellow-50/60 border-yellow-100 shadow-sm';
                                                    iconColor = 'text-yellow-600';
                                                    textColor = 'text-gray-800 font-bold';
                                                    StatusIcon = RotateCcw;
                                                    statusText = 'Volvió al estante';
                                                } else { 
                                                    bgClass = 'bg-gray-50 border-gray-200 opacity-60';
                                                    iconColor = 'text-gray-400';
                                                    textColor = 'text-gray-500 font-medium line-through';
                                                    StatusIcon = XCircle;
                                                    statusText = 'No se usó';
                                                }

                                                return (
                                                    <div key={item.id || idx} className={`flex flex-col p-3 rounded-xl border transition-all ${bgClass}`}>
                                                        <div className="flex items-center justify-between mb-1">
                                                            <div className="flex items-center gap-2 overflow-hidden pr-2">
                                                                <StatusIcon size={16} className={`shrink-0 ${iconColor}`} />
                                                                <span className={`text-sm truncate ${textColor}`}>{item.productName}</span>
                                                            </div>
                                                            {item.isExtra && (
                                                                <span className="text-[9px] uppercase font-black px-2 py-0.5 rounded-md bg-purple-100 text-purple-700 shrink-0">
                                                                    Extra
                                                                </span>
                                                            )}
                                                        </div>
                                                        <span className={`text-[10px] font-black uppercase tracking-wider ml-6 ${iconColor}`}>
                                                            {statusText}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>

                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};