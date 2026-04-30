import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react'; 
import type { InputProps } from '../../types/ui.types';


export const Input = ({ label, type = 'text', ...props }: InputProps) => {
    const [showPassword, setShowPassword] = useState(false);
    
    const isPassword = type === 'password';
    
    const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
                {label}
            </label>
            <div className="relative">
                <input
                    type={inputType}
                    className="appearance-none block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#a3866a] focus:border-transparent transition-all disabled:bg-gray-100 disabled:text-gray-500"
                    {...props} 
                />
                
                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-[#a3866a] transition-colors outline-none"
                    >
                        {showPassword ? (
                            <EyeOff className="h-5 w-5" aria-hidden="true" />
                        ) : (
                            <Eye className="h-5 w-5" aria-hidden="true" />
                        )}
                    </button>
                )}
            </div>
        </div>
    );
};