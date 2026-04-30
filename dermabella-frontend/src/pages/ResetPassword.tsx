// src/pages/ResetPassword.tsx
import { Link } from 'react-router-dom';
import { useResetPasswordForm } from '../hooks/useResetPasswordForm';
import { Alert } from '../components/ui/Alert';
import { Input } from '../components/ui/Input';
import { Loader2, CheckCircle2, Mail } from 'lucide-react';

export default function ResetPassword() {
    const { 
        step, 
        otp, setOtp, 
        newPassword, setNewPassword, 
        confirmPassword, setConfirmPassword, 
        errorMsg, successMsg, verifyingCode, savingPassword, resendLoading, timeLeft,
        handleResendCode, handleVerifyCode, handleSubmit 
    } = useResetPasswordForm();

    const brandColor = "text-[#c9707e]"; 
    const brandBg = "bg-[#c9707e] hover:bg-[#b05f6b]";
    const brandRing = "focus:ring-[#c9707e]";

    const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
        const value = e.target.value;
        if (isNaN(Number(value))) return;
        
        const newOtp = [...otp];
        newOtp[index] = value.substring(value.length - 1);
        setOtp(newOtp);
        
        if (value && index < 5) {
            const nextInput = document.getElementById(`otp-${index + 1}`);
            if (nextInput) nextInput.focus();
        }
        if (value && index === 5) {
            const fullCode = newOtp.join('');
            handleVerifyCode(fullCode); 
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            const prevInput = document.getElementById(`otp-${index - 1}`);
            if (prevInput) prevInput.focus();
        }
    };

    return (
        <div className="min-h-screen flex bg-[#fdfbfb]">
            <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:flex-none lg:w-150 xl:w-175 z-10 relative bg-white shadow-2xl lg:shadow-none">
                <div className="mx-auto w-full max-w-sm lg:max-w-md">
                    
                    <div className="text-center mb-8">
                        <h2 className={`text-4xl font-extrabold ${brandColor} tracking-tight`}>Dermabella</h2>
                        <p className="mt-2 text-sm text-gray-500">
                            {step === 1 ? 'Seguridad de la cuenta' : 'Protege tu cuenta'}
                        </p>
                    </div>

                    <div className="mb-6 space-y-3">
                        {errorMsg && <div className="animate-in fade-in duration-300"><Alert type="error" message={errorMsg} /></div>}
                        {successMsg && <div className="animate-in fade-in slide-in-from-top-2 duration-300"><Alert type="success" message={successMsg} /></div>}
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        
                        {step === 1 && (
                            <div className="animate-in fade-in zoom-in-95 duration-300">
                                <label className="block text-sm font-medium text-gray-700 mb-4 text-center">
                                    Ingresa el código de 6 dígitos
                                </label>
                                
                                <div className="flex justify-center gap-2 sm:gap-3 mb-6 relative">
                                    {verifyingCode && (
                                        <div className="absolute inset-0 bg-white/60 z-10 flex items-center justify-center rounded-lg backdrop-blur-[1px]">
                                            <Loader2 className={`animate-spin h-8 w-8 ${brandColor}`} />
                                        </div>
                                    )}

                                    {otp.map((digit, index) => (
                                        <input
                                            key={index} 
                                            id={`otp-${index}`} 
                                            type="text" 
                                            inputMode="numeric" 
                                            pattern="[0-9]*"
                                            autoComplete="one-time-code"
                                            maxLength={1} 
                                            value={digit}
                                            onChange={(e) => handleOtpChange(e, index)} 
                                            onKeyDown={(e) => handleKeyDown(e, index)} 
                                            disabled={verifyingCode}
                                            className={`w-10 h-12 sm:w-12 sm:h-14 text-center text-xl sm:text-2xl font-bold border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:border-transparent transition-all shadow-sm ${brandRing} ${digit ? 'border-[#c9707e] bg-pink-50/30 text-[#c9707e]' : 'bg-gray-50 text-gray-800'}`}
                                        />
                                    ))}
                                </div>
                                
                                <div className="text-center mt-8 text-sm h-6 flex items-center justify-center">
                                    {timeLeft > 0 ? (
                                        <span className="text-gray-400">
                                            Reenviar código en <span className="font-bold text-gray-600">{timeLeft}s</span>
                                        </span>
                                    ) : (
                                        <button 
                                            type="button" 
                                            onClick={handleResendCode}
                                            disabled={resendLoading}
                                            className={`font-semibold ${brandColor} hover:text-[#b05f6b] transition-all flex items-center gap-2 disabled:opacity-50`}
                                        >
                                            {resendLoading ? (
                                                <><Loader2 className="animate-spin h-4 w-4" /> Enviando al correo...</>
                                            ) : (
                                                <><Mail className="h-4 w-4" /> Reenviar código ahora</>
                                            )}
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="animate-in fade-in slide-in-from-right-8 duration-500 space-y-5">
                                <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3 mb-6">
                                    <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                                    <div>
                                        <h3 className="text-sm font-semibold text-green-800">Identidad Verificada</h3>
                                        <p className="text-xs text-green-600 mt-1">El código es correcto. Ahora puedes crear una contraseña segura.</p>
                                    </div>
                                </div>
                                
                                <Input label="Nueva Contraseña" type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" disabled={savingPassword} />
                                <Input label="Confirmar Nueva Contraseña" type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••••" disabled={savingPassword} />
                                
                                <button type="submit" disabled={savingPassword} className={`w-full flex justify-center items-center py-3 px-4 rounded-xl shadow-md text-sm font-semibold text-white transition-all transform active:scale-[0.98] ${brandBg} disabled:opacity-70 mt-4`}>
                                    {savingPassword ? <><Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5" />Guardando...</> : 'Guardar Nueva Contraseña'}
                                </button>
                            
                            </div>
                        )}
                    </form>

                    <div className="mt-10 text-center">
                        <Link to="/login" className="text-sm font-medium text-gray-400 hover:text-gray-600 transition-colors">Cancelar operación</Link>
                    </div>
                </div>
            </div>

            <div className="hidden lg:block relative flex-1">
                <img className="absolute inset-0 h-full w-full object-cover" src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?q=80&w=2070&auto=format&fit=crop" alt="Dermabella Spa" />
                <div className="absolute inset-0 bg-[#c9707e]/20 mix-blend-multiply"></div>
                <div className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent"></div>
            </div>
        </div>
    );
}