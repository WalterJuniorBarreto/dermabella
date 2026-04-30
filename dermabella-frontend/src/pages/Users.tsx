import { useState, useMemo } from 'react';
import { ShieldAlert, Plus, Search, Edit2, UserX, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';

import { useUsers } from '../hooks/useUsers';
import { useUserActions } from '../hooks/useUserActions'; 

import { CreateUserModal } from '../components/users/CreateUserModal';
import { EditUserModal } from '../components/users/EditUserModel';
import { ConfirmModal } from '../components/ui/ConfirmModel';
import type { UserResponse } from '../types/user.types';

export default function Users() {
    const { users, loading, currentPage, totalPages, totalElements, goToPage, refreshUsers } = useUsers();

    const { handleUpdate, handleSoftDelete, handleHardDelete, actionLoading, actionError, setActionError } = useUserActions(refreshUsers);

    const brandColor = "text-[#c9707e]"; 
    const brandBg = "bg-[#c9707e] hover:bg-[#b05f6b]";

    type ActionType = 'EDIT' | 'SOFT_DELETE' | 'HARD_DELETE' | null;
    const [actionState, setActionState] = useState<{ type: ActionType, user: UserResponse | null }>({ type: null, user: null });
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const [searchTerm, setSearchTerm] = useState('');

    const closeModals = () => {
        setActionState({ type: null, user: null });
        setActionError(null);
    };
    const filteredUsers = useMemo(() => {
        if (!searchTerm) return users; 
        
        return users.filter(user => 
            user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.role.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [users, searchTerm]);

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-start gap-3">
                <ShieldAlert className="h-5 w-5 text-orange-600 mt-0.5" />
                <div>
                    <h3 className="text-sm font-bold text-orange-900">Zona de Súper Administrador</h3>
                    <p className="text-xs text-orange-700 mt-1">
                        Estás viendo datos sensibles. Las eliminaciones permanentes (Hard Delete) no se pueden deshacer.
                    </p>
                </div>
            </div>

            {/* CABECERA Y BUSCADOR */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-gray-900">Gestión de Usuarios</h1>
                    <p className="text-sm text-gray-500">Total registrados: <span className="font-bold text-gray-700">{totalElements}</span></p>
                </div>
                
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input 
                            type="text"
                            placeholder="Buscar por nombre, email o rol..."
                            value={searchTerm} 
                            onChange={(e) => setSearchTerm(e.target.value)} 
                            className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c9707e]/20 outline-none transition-all text-sm shadow-sm"
                        />
                    </div>
                    <button 
                        onClick={() => setIsCreateModalOpen(true)}
                        className={`flex items-center justify-center gap-2 text-white px-5 py-2.5 rounded-xl font-semibold transition-all shadow-md active:scale-95 ${brandBg} whitespace-nowrap`}
                    >
                        <Plus size={18} />
                        Nuevo Usuario
                    </button>
                </div>
            </div>

            {/* LA TABLA BRUTAL */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50/80 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest">Usuario</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest">Rol</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest">Estado</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-gray-400 uppercase tracking-widest text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-16 text-center">
                                        <Loader2 className={`animate-spin mx-auto h-8 w-8 mb-4 ${brandColor}`} />
                                        <p className="text-gray-400 font-medium text-sm">Sincronizando con el servidor...</p>
                                    </td>
                                </tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-gray-500 text-sm">
                                        {searchTerm ? `No hay resultados para "${searchTerm}"` : 'No se encontraron usuarios.'}
                                    </td>
                                </tr>
                            ) : filteredUsers.map((user) => (
                                <tr key={user.id} className="hover:bg-pink-50/40 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-full bg-linear-to-tr from-pink-100 to-pink-50 flex items-center justify-center text-[#c9707e] font-bold shadow-sm border border-pink-100">
                                                {user.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900 text-sm">{user.name}</p>
                                                <p className="text-xs text-gray-500">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                            user.role === 'SUPERADMIN' ? 'bg-purple-100 text-purple-700' : 
                                            user.role === 'ADMIN' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                                        }`}>
                                            {user.role.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className={`h-2 w-2 rounded-full ${user.isActive ? 'bg-green-500' : 'bg-red-400'}`} />
                                            <span className={`text-xs font-bold ${user.isActive ? 'text-gray-700' : 'text-red-500'}`}>
                                                {user.isActive ? 'Activo' : 'Desactivado'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => setActionState({ type: 'EDIT', user })} title="Editar" className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                                                <Edit2 size={16} />
                                            </button>
                                            <button onClick={() => setActionState({ type: 'SOFT_DELETE', user })} title="Suspender (Soft Delete)" className="p-2 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-all">
                                                <UserX size={16} />
                                            </button>

                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {!loading && totalPages > 1 && (
                    <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/30">
                        <span className="text-xs text-gray-500 font-medium">
                            Mostrando página <span className="font-bold text-gray-900">{currentPage + 1}</span> de <span className="font-bold text-gray-900">{totalPages}</span>
                        </span>
                        <div className="flex gap-2">
                            <button 
                                onClick={() => goToPage(currentPage - 1)}
                                disabled={currentPage === 0}
                                className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-white hover:shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                <ChevronLeft size={16} />
                            </button>
                            <button 
                                onClick={() => goToPage(currentPage + 1)}
                                disabled={currentPage === totalPages - 1}
                                className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-white hover:shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

          
            <CreateUserModal 
                isOpen={isCreateModalOpen} 
                onClose={() => setIsCreateModalOpen(false)} 
                onUserCreated={refreshUsers} 
            />

            <EditUserModal 
                user={actionState.type === 'EDIT' ? actionState.user : null}
                onClose={closeModals}
                onUpdate={handleUpdate}
                loading={actionLoading}
                errorMsg={actionError}
            />

            <ConfirmModal 
                isOpen={actionState.type === 'SOFT_DELETE'}
                title={actionState.user?.isActive ? "¿Suspender Usuario?" : "¿Activar Usuario?"}
                message={
                    actionState.user?.isActive 
                    ? `¿Estás seguro de que deseas desactivar a ${actionState.user?.name}? No podrá iniciar sesión en el sistema.`
                    : `¿Deseas volver a habilitar el acceso para ${actionState.user?.name}? Podrá ingresar nuevamente al sistema.`
                }
                confirmText={actionState.user?.isActive ? "Sí, Suspender" : "Sí, Activar"}
                isDanger={actionState.user?.isActive} 
                loading={actionLoading}
                onConfirm={async () => {
                    if (actionState.user) {
                        if (actionState.user.isActive) {
                            if (await handleSoftDelete(actionState.user.id)) closeModals();
                        } else {
                            if (await handleUpdate(actionState.user.id, {
                                name: actionState.user.name,
                                email: actionState.user.email,
                                role: actionState.user.role,
                                isActive: true 
                            })) closeModals();
                        }
                    }
                }}
                onCancel={closeModals}
            />

            <ConfirmModal 
                isOpen={actionState.type === 'HARD_DELETE'}
                title="Eliminación Permanente"
                message={`¡Peligro! Vas a eliminar definitivamente a ${actionState.user?.name} de la base de datos. Esta acción no se puede deshacer.`}
                confirmText="Sí, Eliminar Definitivamente"
                isDanger={true}
                loading={actionLoading}
                onConfirm={async () => {
                    if (actionState.user && await handleHardDelete(actionState.user.id)) closeModals();
                }}
                onCancel={closeModals}
            />

        </div>
    );
}