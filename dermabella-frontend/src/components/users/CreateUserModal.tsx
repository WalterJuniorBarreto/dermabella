import { X, Loader2, ShieldAlert } from 'lucide-react';
import { useCreateUserForm } from '../../hooks/useCreateUserForm';
import { Alert } from '../ui/Alert';
import { Input } from '../ui/Input'; 

interface CreateUserModalProps {
    isOpen: boolean;
    onClose: () => void;
    onUserCreated: () => void; 
}

export const CreateUserModal = ({ isOpen, onClose, onUserCreated }: CreateUserModalProps) => {
    const { formData, handleChange, handleSubmit, loading, errorMsg } = useCreateUserForm(() => {
        onUserCreated();
        onClose();       
    });

    if (!isOpen) return null;

    const brandBg = "bg-[#c9707e] hover:bg-[#b05f6b]";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
            
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-300">
                
                {/* Cabecera */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <h2 className="text-xl font-extrabold text-gray-900">Nuevo Usuario</h2>
                    <button 
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    
                    {errorMsg && <Alert type="error" message={errorMsg} />}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="sm:col-span-2">
                            <Input 
                                label="Nombre Completo" name="name" type="text" 
                                required value={formData.name} onChange={handleChange} 
                                placeholder="Ej. Melisa Sanchez" disabled={loading} 
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <Input 
                                label="Correo Electrónico" name="email" type="email" 
                                required value={formData.email} onChange={handleChange} 
                                placeholder="admin@dermabella.com" disabled={loading} 
                            />
                        </div>

                        <div>
                            <Input 
                                label="Contraseña" name="password" type="password" 
                                required value={formData.password} onChange={handleChange} 
                                placeholder="••••••••" disabled={loading} 
                            />
                        </div>

                        <div>
                            <Input 
                                label="Confirmar Contraseña" name="confirmPassword" type="password" 
                                required value={formData.confirmPassword} onChange={handleChange} 
                                placeholder="••••••••" disabled={loading} 
                            />
                        </div>

                        <div className="sm:col-span-2 space-y-2">
                            <label className="block text-sm font-semibold text-gray-700">Rol del Sistema</label>
                            <div className="relative">
                                <select 
                                    name="role"
                                    value={formData.role}
                                    onChange={handleChange}
                                    disabled={loading}
                                    className="w-full pl-4 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl appearance-none focus:ring-2 focus:ring-[#c9707e]/20 focus:border-[#c9707e] outline-none transition-all text-sm text-gray-800 font-medium"
                                >
                                    <option value="ADMIN">Administrador (Solo Inventario)</option>
                                    <option value="SUPERADMIN">Súper Administrador (Acceso Total)</option>
                                </select>
                                <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-gray-500">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                </div>
                            </div>
                        </div>
                    </div>

                    {formData.role === 'SUPERADMIN' && (
                        <div className="bg-red-50 p-3 rounded-lg border border-red-100 flex items-start gap-2 mt-2 animate-in slide-in-from-top-2">
                            <ShieldAlert className="text-red-500 h-5 w-5 shrink-0" />
                            <p className="text-xs text-red-800 font-medium leading-relaxed">
                                Estás a punto de crear un Súper Administrador. Este usuario tendrá permisos para crear o eliminar permanentemente a otros usuarios.
                            </p>
                        </div>
                    )}

                    {/* Botonera Footer */}
                    <div className="pt-4 flex items-center justify-end gap-3 border-t border-gray-50 mt-6">
                        <button 
                            type="button" 
                            onClick={onClose} 
                            disabled={loading}
                            className="px-5 py-2.5 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition-all disabled:opacity-50"
                        >
                            Cancelar
                        </button>
                        <button 
                            type="submit" 
                            disabled={loading}
                            className={`flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-bold text-white rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-70 ${brandBg}`}
                        >
                            {loading ? (
                                <><Loader2 className="animate-spin h-4 w-4" /> Guardando...</>
                            ) : 'Crear Usuario'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};