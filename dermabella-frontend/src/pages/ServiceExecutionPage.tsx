import { useState, useMemo, useCallback } from 'react';
import type { FormEvent } from 'react';
import {Scissors, User, AlignLeft, CheckCircle2, RotateCcw, XCircle,Plus, Search, Save, AlertCircle, Loader2, Trash2} from 'lucide-react';
import { useServiceExecution } from '../hooks/useServiceExecution';
import { useProductList } from '../hooks/useProductList';
import type { ConsumptionStatus } from '../types/salon.types';
import { Alert } from '../components/ui/Alert';


interface ConsumptionRow {
    id: string; 
    productId: number;
    productName: string;
    isExtra: boolean;
    status: ConsumptionStatus | null; 
}

export default function ServiceExecutionPage() {
    const { products } = useProductList(); 

    const [selectedServiceId, setSelectedServiceId] = useState<number | ''>('');
    const [staffName, setStaffName] = useState('');
    const [comments, setComments] = useState('');
    const [rows, setRows] = useState<ConsumptionRow[]>([]);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);

    const [searchExtra, setSearchExtra] = useState('');
    const [selectedExtraId, setSelectedExtraId] = useState<number | ''>('');

    const generateId = () => Math.random().toString(36).substring(2, 9) + Date.now().toString(36);


    const resetForm = useCallback(() => {
        setSelectedServiceId(''); 
        setStaffName(''); 
        setComments(''); 
        setRows([]);
        setSearchExtra('');
        setSelectedExtraId('');
    }, []);

    const { catalog, loadingCatalog, submitExecution, isSaving, saveError, setSaveError } = useServiceExecution(() => {
        setSuccessMsg('¡Servicio registrado y stock actualizado correctamente!');
        resetForm();
        setTimeout(() => setSuccessMsg(null), 4000);
    });

    const handleServiceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value;
        const newServiceId = val ? Number(val) : '';
        
        setSelectedServiceId(newServiceId); 

        if (!newServiceId) {
            setRows([]);
            return;
        }

        const service = catalog.find(s => s.id === newServiceId);
        if (service) {
            const initialRows: ConsumptionRow[] = [];
            service.recipeItems.forEach(item => {
                for (let i = 0; i < item.defaultQuantity; i++) {
                    initialRows.push({
                        id: generateId(), 
                        productId: item.productId,
                        productName: item.productName,
                        isExtra: false,
                        status: null 
                    });
                }
            });
            setRows(initialRows);
        } else {
            setRows([]);
        }
    };

    const handleStatusChange = (rowId: string, status: ConsumptionStatus) => {
        setRows(prev => prev.map(r => r.id === rowId ? { ...r, status } : r));
    };

    const handleAddExtra = () => {
        if (!selectedExtraId) return;
        const prod = products.find(p => p.id === Number(selectedExtraId));
        if (!prod) return;
        setRows(prev => [...prev, {
            id: generateId(),
            productId: prod.id,
            productName: prod.name,
            isExtra: true, 
            status: null
        }]);
        setSelectedExtraId('');
        setSearchExtra('');
    };

    const handleRemoveExtra = (rowId: string) => {
        setRows(prev => prev.filter(r => r.id !== rowId));
    };
    const isFormValid = selectedServiceId && staffName.trim().length > 0 && rows.length > 0 && rows.every(r => r.status !== null);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!isFormValid) return;
        await submitExecution({
            salonServiceId: Number(selectedServiceId),
            staffName: staffName.trim(),
            comments: comments.trim() || undefined,
            consumedItems: rows.map(r => ({
                productId: r.productId,
                status: r.status!, 
                isExtra: r.isExtra
            }))
        });
    };

    const filteredExtras = useMemo(() => {
        if (!searchExtra) return products.filter(p => p.isActive).slice(0, 10);
        return products.filter(p => p.isActive && p.name.toLowerCase().includes(searchExtra.toLowerCase()));
    }, [products, searchExtra]);


    return (
        <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500 pb-12">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2">
                    <Scissors className="text-[#c9707e]" /> Registrar Servicio Realizado
                </h1>
                <p className="text-sm text-gray-500 mt-1">Auditoría de consumos en cabina. Seleccione el servicio y audite cada producto utilizado.</p>
            </div>
            {saveError && <Alert type="error" message={saveError} onClose={() => setSaveError(null)} />}
            {successMsg && <Alert type="success" message={successMsg} onClose={() => setSuccessMsg(null)} />}
            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-4 space-y-4">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-6 space-y-5">
                        <div className="space-y-2">
                            <label className="block text-xs font-extrabold text-gray-700 uppercase tracking-wider">
                                1. Tratamiento / Servicio
                            </label>
                            {loadingCatalog ? (
                                <div className="p-3 text-sm text-gray-500 bg-gray-50 rounded-xl flex items-center gap-2"><Loader2 className="animate-spin h-4 w-4"/> Cargando catálogo...</div>
                            ) : (
                                <select
    required value={selectedServiceId}
    onChange={handleServiceChange} 
    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#c9707e]/30 text-sm font-bold text-gray-700"
>
                                    <option value="" disabled>Seleccione el servicio...</option>
                                    {catalog.map(s => (
                                        <option key={s.id} value={s.id}>{s.name} ({s.categoryName})</option>
                                    ))}
                                </select>
                            )}
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-extrabold text-gray-700 uppercase tracking-wider flex items-center gap-1"><User size={14}/> 2. Personal que atendió</label>
                            <input
                                type="text" required placeholder="Ej. Kyara Castro"
                                value={staffName} onChange={e => setStaffName(e.target.value)}
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#c9707e]/30 text-sm font-medium"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-extrabold text-gray-700 uppercase tracking-wider flex items-center gap-1"><AlignLeft size={14}/> 3. Comentarios (Opcional)</label>
                            <textarea
                                rows={3} placeholder="Detalles de la sesión..."
                                value={comments} onChange={e => setComments(e.target.value)}
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#c9707e]/30 text-sm resize-none custom-scrollbar"
                            />
                        </div>
                        <div className="pt-4 border-t border-gray-100">
                            <button
                                type="submit"
                                disabled={!isFormValid || isSaving}
                                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-white shadow-md transition-all bg-[#c9707e] hover:bg-[#b05f6b] disabled:bg-gray-300 disabled:cursor-not-allowed disabled:shadow-none"
                            >
                                {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                                {isSaving ? 'Guardando...' : 'Guardar y Descontar Stock'}
                            </button>
                            {!isFormValid && selectedServiceId && (
                                <p className="text-[10px] text-red-500 text-center mt-2 font-bold flex justify-center items-center gap-1">
                                    <AlertCircle size={12}/> Responde todas las filas para continuar
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-8 space-y-4">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 min-h-125">
                        <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                            <div>
                                <h2 className="font-extrabold text-lg text-gray-900">Auditoría de Consumo</h2>
                                <p className="text-xs text-gray-500">Obligatorio: Marque el destino de cada unidad.</p>
                            </div>
                        </div>
                        {!selectedServiceId ? (
                            <div className="h-64 flex flex-col items-center justify-center text-gray-400 gap-3 opacity-60">
                                <Scissors size={48} />
                                <p className="text-sm font-bold">Seleccione un servicio para ver la receta.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {rows.map((row, index) => (
                                    <div key={row.id} className={`p-4 rounded-xl border-2 transition-all duration-300 ${row.status === 'TERMINADO' ? 'border-red-200 bg-red-50/30' : row.status === 'EN_USO' ? 'border-yellow-200 bg-yellow-50/30' : row.status === 'NO_USADO' ? 'border-gray-200 bg-gray-50' : 'border-dashed border-gray-300 bg-white'}`}>
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center font-black text-xs shrink-0">
                                                    {index + 1}
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-gray-900 text-sm">{row.productName}</h3>
                                                    <span className={`text-[10px] uppercase font-black px-2 py-0.5 rounded-md ${row.isExtra ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                                        {row.isExtra ? 'Agregado Extra' : 'De Receta'}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <button type="button" onClick={() => handleStatusChange(row.id, 'TERMINADO')} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all ${row.status === 'TERMINADO' ? 'bg-red-500 text-white shadow-md' : 'bg-gray-100 text-gray-500 hover:bg-red-50 hover:text-red-500'}`}>
                                                    <CheckCircle2 size={14} /> Se acabó
                                                </button>
                                                <button type="button" onClick={() => handleStatusChange(row.id, 'EN_USO')} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all ${row.status === 'EN_USO' ? 'bg-yellow-500 text-white shadow-md' : 'bg-gray-100 text-gray-500 hover:bg-yellow-50 hover:text-yellow-600'}`}>
                                                    <RotateCcw size={14} /> Volvió al estante
                                                </button>
                                                <button type="button" onClick={() => handleStatusChange(row.id, 'NO_USADO')} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all ${row.status === 'NO_USADO' ? 'bg-gray-600 text-white shadow-md' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                                                    <XCircle size={14} /> No se usó
                                                </button>
                                                {row.isExtra && (
                                                    <button type="button" onClick={() => handleRemoveExtra(row.id)} className="p-2 ml-1 text-red-400 hover:bg-red-100 rounded-lg"><Trash2 size={16}/></button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                <div className="mt-8 pt-6 border-t border-gray-100">
                                    <h4 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                                        <Plus size={16} className="text-[#c9707e]" /> Agregar Producto Extra o Duplicado
                                    </h4>
                                    <div className="flex flex-col sm:flex-row gap-3">
                                        <div className="relative flex-1">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                            <input type="text" placeholder="Buscar en catálogo..." value={searchExtra} onChange={e => setSearchExtra(e.target.value)} className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none text-sm focus:ring-2 focus:ring-[#c9707e]/30" />
                                        </div>
                                        <select value={selectedExtraId} onChange={e => setSelectedExtraId(Number(e.target.value))} className="flex-1 p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none text-sm focus:ring-2 focus:ring-[#c9707e]/30">
                                            <option value="">Seleccione para agregar...</option>
                                            {filteredExtras.map(p => (
                                                <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>
                                            ))}
                                        </select>
                                        <button type="button" onClick={handleAddExtra} disabled={!selectedExtraId} className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 text-white rounded-xl font-bold text-sm transition-colors shadow-sm">
                                            Añadir Fila
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </form>
        </div>
    );
} 