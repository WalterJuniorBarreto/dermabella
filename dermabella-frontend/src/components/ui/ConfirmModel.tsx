import { AlertTriangle, Loader2 } from 'lucide-react';

interface ConfirmModalProps {
    isOpen: boolean;
    title: string;
    message: string;
    confirmText?: string;
    isDanger?: boolean;
    loading: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

export const ConfirmModal = ({ isOpen, title, message, confirmText = "Confirmar", isDanger = false, loading, onConfirm, onCancel }: ConfirmModalProps) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-300 p-6 text-center">
                
                <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full mb-4 ${isDanger ? 'bg-red-100' : 'bg-orange-100'}`}>
                    <AlertTriangle className={`h-8 w-8 ${isDanger ? 'text-red-600' : 'text-orange-600'}`} />
                </div>
                
                <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 mb-6">{message}</p>

                <div className="flex flex-col gap-3">
                    <button 
                        onClick={onConfirm} 
                        disabled={loading}
                        className={`w-full py-3 rounded-xl font-bold text-white shadow-md transition-all active:scale-95 flex justify-center items-center gap-2 disabled:opacity-70 ${isDanger ? 'bg-red-600 hover:bg-red-700' : 'bg-orange-500 hover:bg-orange-600'}`}
                    >
                        {loading ? <><Loader2 className="animate-spin h-5 w-5" /> Procesando...</> : confirmText}
                    </button>
                    <button 
                        onClick={onCancel} 
                        disabled={loading}
                        className="w-full py-3 rounded-xl font-bold text-gray-600 bg-gray-50 hover:bg-gray-100 transition-all disabled:opacity-50"
                    >
                        Cancelar
                    </button>
                </div>
            </div>
        </div>
    );
};