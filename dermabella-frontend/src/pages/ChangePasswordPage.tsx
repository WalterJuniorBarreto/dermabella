import { useState, type FormEvent } from 'react';
import { Key, ShieldCheck, Loader2 } from 'lucide-react';
import { Input } from '../components/ui/Input';
import { Alert } from '../components/ui/Alert';
import api from '../api/axios';
import axios from 'axios';

export default function ChangePasswordPage() {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setErrorMsg(null);
        setSuccessMsg(null);

        if (newPassword !== confirmPassword) {
            setErrorMsg('Las contraseñas nuevas no coinciden.');
            return;
        }

        if (newPassword.length < 8) {
            setErrorMsg('La nueva contraseña debe tener al menos 8 caracteres.');
            return;
        }

        setLoading(true);
        try {
            await api.post('/auth/change-password', {
                currentPassword,
                newPassword
            });
            
            setSuccessMsg('¡Tu contraseña ha sido actualizada con éxito!');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            
            setTimeout(() => setSuccessMsg(null), 5000);
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.data) {
                setErrorMsg(error.response.data.detail || 'Error al cambiar la contraseña.');
            } else {
                setErrorMsg('Ocurrió un error inesperado.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-500">
            
            {/* CABECERA */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                <div className="p-3 bg-pink-50 text-[#c9707e] rounded-xl">
                    <ShieldCheck size={28} />
                </div>
                <div>
                    <h1 className="text-2xl font-extrabold text-gray-900">Seguridad de la Cuenta</h1>
                    <p className="text-sm text-gray-500 mt-1">Actualiza tu contraseña para mantener tu cuenta protegida.</p>
                </div>
            </div>

            {/* ZONA DE ALERTAS */}
            {errorMsg && <Alert type="error" message={errorMsg} />}
            {successMsg && <Alert type="success" message={successMsg} />}

            {/* FORMULARIO */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 sm:p-8 md:w-2/3 lg:w-1/2">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        
                        <div className="pb-4 border-b border-gray-100">
                            <Input 
                                label="Contraseña Actual" 
                                type="password" 
                                required 
                                value={currentPassword} 
                                onChange={(e) => setCurrentPassword(e.target.value)} 
                                placeholder="••••••••" 
                                disabled={loading} 
                            />
                        </div>

                        <Input 
                            label="Nueva Contraseña" 
                            type="password" 
                            required 
                            value={newPassword} 
                            onChange={(e) => setNewPassword(e.target.value)} 
                            placeholder="••••••••" 
                            disabled={loading} 
                        />
                        
                        <Input 
                            label="Confirmar Nueva Contraseña" 
                            type="password" 
                            required 
                            value={confirmPassword} 
                            onChange={(e) => setConfirmPassword(e.target.value)} 
                            placeholder="••••••••" 
                            disabled={loading} 
                        />

                        <div className="pt-4">
                            <button 
                                type="submit" 
                                disabled={loading || !currentPassword || !newPassword || !confirmPassword} 
                                className="flex justify-center items-center gap-2 w-full sm:w-auto px-6 py-3 bg-[#c9707e] hover:bg-[#b05f6b] text-white rounded-xl font-bold text-sm shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? <Loader2 className="animate-spin h-4 w-4" /> : <Key size={16} />}
                                {loading ? 'Actualizando...' : 'Actualizar Contraseña'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}