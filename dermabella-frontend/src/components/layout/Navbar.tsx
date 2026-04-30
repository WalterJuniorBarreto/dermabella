import { useState, useRef, useEffect } from 'react';
import { UserCircle, Key, LogOut, ChevronDown, Menu } from 'lucide-react'; 
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

interface NavbarProps {
    onMenuToggle: () => void;
}

export const Navbar = ({ onMenuToggle }: NavbarProps) => {
    const { user, logout } = useAuth(); 
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-30 px-4 sm:px-8 flex items-center justify-between lg:justify-end">
            
            <button 
                onClick={onMenuToggle}
                className="lg:hidden p-2 -ml-2 text-gray-500 hover:bg-gray-100 hover:text-[#c9707e] rounded-xl transition-colors"
            >
                <Menu size={28} />
            </button>

            {/*ZONA DE PERFIL Y DROPDOWN */}
            <div className="relative" ref={dropdownRef}>
                <div 
                    onClick={() => setDropdownOpen(!dropdownOpen)} 
                    className="flex items-center gap-3 cursor-pointer group select-none"
                >
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-bold text-gray-900 group-hover:text-[#c9707e] transition-colors">
                            {user?.name || 'Usuario Dermabella'}
                        </p>
                        <p className="text-[10px] font-black text-[#c9707e] uppercase tracking-widest">
                            {user?.role || 'Sin Rol'}
                        </p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                        <div className="h-10 w-10 rounded-full bg-pink-50 border-2 border-white shadow-sm flex items-center justify-center text-[#c9707e] group-hover:bg-[#c9707e] group-hover:text-white transition-colors">
                            <UserCircle size={24} />
                        </div>
                        <ChevronDown size={14} className={`text-gray-400 transition-transform duration-300 ${dropdownOpen ? 'rotate-180 text-[#c9707e]' : ''}`} />
                    </div>
                </div>

                {/*EL MENÚ DESPLEGABLE */}
                {dropdownOpen && (
                    <div className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 animate-in fade-in slide-in-from-top-2 z-50">
                        <div className="px-4 py-2 border-b border-gray-50 mb-1 sm:hidden">
                            <p className="text-sm font-bold text-gray-900 truncate">{user?.name}</p>
                            <p className="text-[10px] font-black text-[#c9707e] uppercase">{user?.role}</p>
                        </div>
                        
                        <Link 
                            to="/change-password" 
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:text-[#c9707e] transition-colors"
                        >
                            <Key size={16} /> Cambiar Contraseña
                        </Link>
                        
                        <button 
                            onClick={() => {
                                setDropdownOpen(false);
                                logout();
                            }}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                            <LogOut size={16} /> Cerrar Sesión
                        </button>
                    </div>
                )}
            </div>
        </header>
    );
};