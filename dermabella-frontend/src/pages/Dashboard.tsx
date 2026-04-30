import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
    Package, AlertOctagon, TrendingDown, ClipboardCheck, 
    ArrowRight, Loader2, Activity, BellRing, CalendarClock, X, AlertTriangle 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

interface DashboardData {
    totalProducts: number;
    lowStockCount: number;
    outOfStockCount: number;
    servicesTodayCount: number;
    expiringSoonCount: number; 
    expiringProducts: { id: number, name: string, stock: number, expirationDate: string }[];
    
    criticalProducts: { id: number, name: string, stock: number, minStock: number }[];
    recentServices: { id: number, serviceName: string, staffName: string, time: string }[];
}

export default function Dashboard() {
    const { user } = useAuth();
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    
    const [isExpiringModalOpen, setIsExpiringModalOpen] = useState(false);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await api.get('/dashboard/summary');
                setData(response.data);
            } catch (error) {
                console.error("Error al cargar dashboard", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboard();
    }, []);

    if (loading) return <div className="h-full flex flex-col items-center justify-center p-20"><Loader2 className="animate-spin text-[#c9707e] h-12 w-12 mb-4" /></div>;

    return (
        <div className="space-y-6 animate-in fade-in duration-500 pb-10 relative">
            
            <div className="bg-linear-to-r from-[#c9707e] to-[#a85a67] rounded-3xl p-8 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black mb-1">¡Hola, {user?.name.split(' ')[0]}! 👋</h1>
                    <p className="text-pink-100 text-sm font-medium">Aquí está el resumen operativo de DermaBella para el día de hoy.</p>
                </div>
                <div className="flex gap-3">
                    <Link to="/services/executions/new" className="bg-white text-[#c9707e] px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-pink-50 transition-colors shadow-sm flex items-center gap-2">
                        <ClipboardCheck size={18} /> Nueva Atención
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 group"><div className="p-4 bg-blue-50 text-blue-600 rounded-2xl group-hover:scale-110 transition-transform"><Package size={28} /></div><div><p className="text-xs text-gray-500 font-bold uppercase">Total Productos</p><p className="text-2xl font-black text-gray-900">{data?.totalProducts}</p></div></div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 group"><div className="p-4 bg-yellow-50 text-yellow-600 rounded-2xl group-hover:scale-110 transition-transform"><TrendingDown size={28} /></div><div><p className="text-xs text-gray-500 font-bold uppercase">Stock Bajo</p><p className="text-2xl font-black text-gray-900">{data?.lowStockCount}</p></div></div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 group"><div className="p-4 bg-red-50 text-red-600 rounded-2xl group-hover:scale-110 transition-transform"><AlertOctagon size={28} /></div><div><p className="text-xs text-gray-500 font-bold uppercase">Agotados (Stock 0)</p><p className="text-2xl font-black text-gray-900">{data?.outOfStockCount}</p></div></div>
                
                <div onClick={() => setIsExpiringModalOpen(true)} className="bg-orange-50 p-6 rounded-2xl shadow-sm border border-orange-200 flex items-center gap-4 cursor-pointer hover:shadow-md hover:scale-[1.02] transition-all group">
                    <div className="p-4 bg-orange-100 text-orange-600 rounded-2xl group-hover:scale-110 transition-transform">
                        <CalendarClock size={28} />
                    </div>
                    <div>
                        <p className="text-xs text-orange-600 font-bold uppercase">Por Vencer</p>
                        <p className="text-2xl font-black text-orange-900">{data?.expiringSoonCount || 0}</p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 group"><div className="p-4 bg-green-50 text-green-600 rounded-2xl group-hover:scale-110 transition-transform"><Activity size={28} /></div><div><p className="text-xs text-gray-500 font-bold uppercase">Atenciones Hoy</p><p className="text-2xl font-black text-gray-900">{data?.servicesTodayCount}</p></div></div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col">
                    <div className="p-6 border-b border-gray-50 flex justify-between items-center">
                        <h3 className="font-extrabold text-gray-900 flex items-center gap-2">
                            <BellRing className="text-red-500" size={18} /> Alertas de Inventario
                        </h3>
                        <Link to="/products" className="text-xs font-bold text-[#c9707e] hover:underline flex items-center gap-1">Ver todos <ArrowRight size={14}/></Link>
                    </div>
                    <div className="p-4 flex-1">
                        {data?.criticalProducts.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400 py-10">
                                <Package size={32} className="mb-2 opacity-50"/>
                                <p className="text-sm font-medium">Todo el stock está saludable.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {data?.criticalProducts.map(prod => (
                                    <div key={prod.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100">
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">{prod.name}</p>
                                            <p className="text-xs text-gray-500">Mínimo permitido: {prod.minStock}</p>
                                        </div>
                                        <span className={`px-3 py-1 rounded-lg text-xs font-black shadow-sm ${prod.stock === 0 ? 'bg-red-500 text-white' : 'bg-yellow-400 text-yellow-900'}`}>
                                            Stock: {prod.stock}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* ÚLTIMAS ATENCIONES */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col">
                    <div className="p-6 border-b border-gray-50 flex justify-between items-center">
                        <h3 className="font-extrabold text-gray-900 flex items-center gap-2">
                            <Activity className="text-green-500" size={18} /> Actividad en Cabina (Hoy)
                        </h3>
                        <Link to="/services/executions/history" className="text-xs font-bold text-[#c9707e] hover:underline flex items-center gap-1">Historial <ArrowRight size={14}/></Link>
                    </div>
                    <div className="p-4 flex-1">
                        {data?.recentServices.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400 py-10">
                                <ClipboardCheck size={32} className="mb-2 opacity-50"/>
                                <p className="text-sm font-medium">No hay atenciones registradas hoy.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {data?.recentServices.map(srv => (
                                    <div key={srv.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-full bg-pink-50 flex items-center justify-center text-[#c9707e] font-black text-xs">
                                                {srv.staffName.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-gray-900">{srv.serviceName}</p>
                                                <p className="text-xs text-gray-500">Atendido por {srv.staffName}</p>
                                            </div>
                                        </div>
                                        <div className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded-md">
                                            {srv.time}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

            </div>

            {isExpiringModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95">
                        <div className="flex items-center justify-between px-6 py-5 bg-orange-50 border-b border-orange-100">
                            <h2 className="text-xl font-black text-orange-800 flex items-center gap-2">
                                <CalendarClock className="text-orange-600" /> Detalle de Próximos a Vencer (60 días)
                            </h2>
                            <button onClick={() => setIsExpiringModalOpen(false)} className="p-2 text-orange-400 hover:bg-orange-100 rounded-full transition-colors"><X size={20} /></button>
                        </div>
                        <div className="p-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
                            {!data?.expiringProducts || data.expiringProducts.length === 0 ? (
                                <p className="text-center text-gray-500 font-bold py-10">No hay lotes en riesgo actualmente.</p>
                            ) : (
                                <div className="space-y-3">
                                    {data.expiringProducts.map(prod => (
                                        <div key={prod.id} className="flex items-center justify-between p-4 rounded-xl bg-orange-50/50 border border-orange-100">
                                            <div>
                                                <p className="text-sm font-bold text-gray-900">{prod.name}</p>
                                                <p className="text-xs font-bold text-orange-600 flex items-center gap-1 mt-1">
                                                    <AlertTriangle size={12}/> Vence el: {prod.expirationDate}
                                                </p>
                                            </div>
                                            <span className="px-3 py-1 rounded-lg text-sm font-black shadow-sm bg-orange-500 text-white">
                                                Lote: {prod.stock} un.
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}