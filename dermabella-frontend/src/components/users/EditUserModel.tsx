import { useState, useEffect, type FormEvent } from 'react';
import { X, Loader2 } from 'lucide-react';
import { Input } from '../ui/Input';
import { Alert } from '../ui/Alert';
import type { UserResponse, UserUpdateRequest, Role } from '../../types/user.types';

interface EditUserModalProps {
    user: UserResponse | null;
    onClose: () => void;
    onUpdate: (id: number, data: UserUpdateRequest) => Promise<boolean>;
    loading: boolean;
    errorMsg: string | null;
}

export const EditUserModal = ({ user, onClose, onUpdate, loading, errorMsg }: EditUserModalProps) => {
    const [formData, setFormData] = useState<UserUpdateRequest>({ name: '', email: '', role: 'ADMIN', isActive: true });

    useEffect(() => {
        if (user) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setFormData({ name: user.name, email: user.email, role: user.role, isActive: user.isActive });
        }
    }, [user]);

    if (!user) return null;

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const success = await onUpdate(user.id, formData);
        if (success) onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 p-6">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-extrabold text-gray-900">Editar Usuario</h2>
                    <button onClick={onClose} disabled={loading} className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-full">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {errorMsg && <Alert type="error" message={errorMsg} />}

                    <Input label="Nombre" name="name" type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required disabled={loading} />
                    <Input label="Correo" name="email" type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required disabled={loading} />
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700">Rol</label>
                            <select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value as Role})} disabled={loading} className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c9707e]/20 outline-none text-sm">
                                <option value="ADMIN">ADMIN</option>
                                <option value="SUPERADMIN">SUPERADMIN</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700">Estado</label>
                            <select value={formData.isActive ? 'true' : 'false'} onChange={(e) => setFormData({...formData, isActive: e.target.value === 'true'})} disabled={loading} className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c9707e]/20 outline-none text-sm">
                                <option value="true">Activo</option>
                                <option value="false">Desactivado</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-50">
                        <button type="button" onClick={onClose} disabled={loading} className="px-5 py-2.5 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-xl">Cancelar</button>
                        <button type="submit" disabled={loading} className="px-6 py-2.5 text-sm font-bold text-white bg-[#c9707e] hover:bg-[#b05f6b] rounded-xl flex items-center gap-2">
                            {loading ? <Loader2 className="animate-spin h-4 w-4" /> : 'Guardar Cambios'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};