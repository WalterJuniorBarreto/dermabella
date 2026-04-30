import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
    LayoutDashboard, Package, Tags, Users, LogOut, 
    ChevronRight, ChevronDown, Archive, Scissors, ClipboardCheck, X 
} from 'lucide-react'; 

const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', roles: ['SUPERADMIN', 'ADMIN'] },
    { 
        name: 'Atenciones', icon: ClipboardCheck, roles: ['SUPERADMIN', 'ADMIN'],
        subItems: [
            { name: 'Atención de Hoy', path: '/services/executions/new' },
            { name: 'Historial de Atenciones', path: '/services/executions/history' }
        ]
    },
    { 
        name: 'Servicios', icon: Scissors, roles: ['SUPERADMIN', 'ADMIN'],
        subItems: [
            { name: 'Crear / Catálogo', path: '/services/catalog' },
            { name: 'Categorías de Servicio', path: '/services/categories' }
        ]
    },
    { name: 'Historial Inventario', icon: Archive, path: '/inventory/history', roles: ['SUPERADMIN', 'ADMIN'] },
    { name: 'Productos Físicos', icon: Package, path: '/products', roles: ['SUPERADMIN', 'ADMIN'] },
    { name: 'Categorías de Prod.', icon: Tags, path: '/categories', roles: ['SUPERADMIN', 'ADMIN'] },
    { name: 'Usuarios', icon: Users, path: '/users', roles: ['SUPERADMIN'] }, 
];

interface SidebarProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
}

export const Sidebar = ({ isOpen, setIsOpen }: SidebarProps) => {
    const location = useLocation();
    const { user, logout } = useAuth(); 
    const currentUserRole = user?.role || 'NINGUNO'; 
    const allowedMenuItems = menuItems.filter(item => item.roles.includes(currentUserRole));

    const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});

    const toggleMenu = (menuName: string) => {
        setOpenMenus(prev => ({ ...prev, [menuName]: !prev[menuName] }));
    };

    return (
        <aside className={`
            fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-100 flex flex-col h-screen
            transition-transform duration-300 ease-in-out
            lg:static lg:translate-x-0
            ${isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
        `}>
            <div className="p-6 shrink-0 border-b border-gray-50 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-black tracking-tighter text-[#c9707e]">DERMABELLA</h1>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Management System</p>
                </div>
                <button onClick={() => setIsOpen(false)} className="lg:hidden p-2 text-gray-400 hover:bg-gray-100 rounded-lg">
                    <X size={20} />
                </button>
            </div>

            <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto custom-scrollbar">
                {allowedMenuItems.map((item) => {
                    
                    if (!item.subItems) {
                        const isActive = location.pathname.startsWith(item.path!);
                        return (
                            <Link 
                                key={item.name} 
                                to={item.path!} 
                                onClick={() => setIsOpen(false)} 
                                className={`flex items-center justify-between group px-4 py-3 rounded-xl transition-all duration-300 ${isActive ? 'bg-pink-50 text-[#c9707e] shadow-sm' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <item.icon size={20} className={isActive ? 'text-[#c9707e]' : 'group-hover:scale-110 transition-transform'} />
                                    <span className="font-semibold text-sm">{item.name}</span>
                                </div>
                                {isActive && <ChevronRight size={16} className="animate-in slide-in-from-left-2" />}
                            </Link>
                        );
                    }

                    const isAnySubItemActive = item.subItems.some(sub => location.pathname.startsWith(sub.path));
                    const isMenuOpen = openMenus[item.name] || isAnySubItemActive; 

                    return (
                        <div key={item.name} className="space-y-1">
                            <button 
                                onClick={() => toggleMenu(item.name)}
                                className={`cursor-pointer w-full flex items-center justify-between group px-4 py-3 rounded-xl transition-all duration-300 ${isAnySubItemActive ? 'text-[#c9707e]' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <item.icon size={20} className={`${isAnySubItemActive ? 'text-[#c9707e]' : 'group-hover:scale-110 transition-transform'}`} />
                                    <span className="font-semibold text-sm">{item.name}</span>
                                </div>
                                <ChevronDown size={16} className={`transition-transform duration-300 ${isMenuOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {isMenuOpen && (
                                <div className="pl-11 pr-2 py-1 space-y-1 animate-in slide-in-from-top-2 duration-200">
                                    {item.subItems.map(sub => {
                                        const isSubActive = location.pathname.startsWith(sub.path);
                                        return (
                                            <Link 
                                                key={sub.name} 
                                                to={sub.path} 
                                                onClick={() => setIsOpen(false)} // 🚨 CIERRA AL HACER CLIC EN SUBMENÚ
                                                className={`block px-3 py-2 rounded-lg text-xs font-bold transition-all ${isSubActive ? 'bg-[#c9707e] text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'}`}
                                            >
                                                {sub.name}
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-gray-100 space-y-2 shrink-0 bg-gray-50/50">
                <button onClick={logout} className="flex items-center gap-3 w-full px-4 py-3 text-red-400 hover:bg-red-50 rounded-xl transition-all font-medium text-sm cursor-pointer">
                    <LogOut size={20} /> Cerrar Sesión
                </button>
            </div>
        </aside>
    );
};