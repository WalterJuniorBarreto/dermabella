import { X } from 'lucide-react'; 
import type { AlertProps } from "../../types/ui.types";

export const Alert = ({ type, message, onClose }: AlertProps) => {
    const styles = {
        error: "bg-red-50 border-red-500 text-red-700",
        success: "bg-green-50 border-green-500 text-green-700"
    };

    return (
        <div 
            role="alert" 
            className={`border-l-4 p-4 rounded-md flex items-center justify-between shadow-sm ${styles[type]}`}
        >
            <p className="text-sm font-bold">{message}</p>
            
            {onClose && (
                <button 
                    onClick={onClose}
                    className="ml-4 opacity-60 hover:opacity-100 transition-opacity p-1 rounded-full hover:bg-black/5"
                    aria-label="Cerrar alerta"
                >
                    <X size={18} />
                </button>
            )}
        </div>
    );
};