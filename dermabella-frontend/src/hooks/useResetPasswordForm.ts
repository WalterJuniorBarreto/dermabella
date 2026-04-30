import { useState, useEffect, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/auth.service';
import axios from 'axios';

export const useResetPasswordForm = () => {
    const [step, setStep] = useState<1 | 2>(1);
    const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
    const [newPassword, setNewPassword] = useState<string>('');
    const [confirmPassword, setConfirmPassword] = useState<string>('');
    
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    
    const [verifyingCode, setVerifyingCode] = useState<boolean>(false);
    const [savingPassword, setSavingPassword] = useState<boolean>(false);
    const [resendLoading, setResendLoading] = useState<boolean>(false); 
    
    const [timeLeft, setTimeLeft] = useState<number>(60);
    const navigate = useNavigate();

    useEffect(() => {
        if (timeLeft <= 0) return;
        const timerId = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
        return () => clearTimeout(timerId);
    }, [timeLeft]);

    const handleResendCode = async () => {
        const email = localStorage.getItem('resetEmail'); 
        
        if (!email) {
            setErrorMsg("No pudimos identificar tu correo. Por favor, vuelve a iniciar el proceso.");
            return;
        }

        setResendLoading(true);
        setErrorMsg(null);
        setSuccessMsg(null);

        try {
            await authService.forgotPassword({ email });
            setTimeLeft(60); 
            setSuccessMsg("¡Magia! Un nuevo código ha sido enviado a tu correo.");
            setTimeout(() => setSuccessMsg(null), 5000);
        } catch {
            setErrorMsg("Hubo un error al reenviar el código. Intenta nuevamente.");

        } finally {
            setResendLoading(false);
        }
    };

    const handleVerifyCode = async (codeToVerify?: string) => {
        const token = codeToVerify || otp.join('');
        if (token.length < 6) return;

        setVerifyingCode(true);
        setErrorMsg(null);
        setSuccessMsg(null); 
        
        try {
            await authService.verifyToken(token);
            setStep(2);
        } catch (error: unknown) {
            setOtp(['', '', '', '', '', '']);
            document.getElementById('otp-0')?.focus();
            
            if (axios.isAxiosError(error) && error.response?.data?.detail) {
                setErrorMsg(error.response.data.detail);
            } else {
                setErrorMsg('El código es incorrecto o ha expirado.');
            }
        } finally {
            setVerifyingCode(false);
        }
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMsg(null);

        if (step === 1) {
            const token = otp.join('');
            if (token.length === 6) {
                handleVerifyCode(token); 
            } else {
                setErrorMsg('Por favor, completa los 6 dígitos del código.');
            }
            return; 
        }

        const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&_-]{8,}$/;
        if (!passwordRegex.test(newPassword)) {
            setErrorMsg('La nueva contraseña debe tener al menos 8 caracteres, contener letras y al menos un número.');
            return;
        }

        if (newPassword !== confirmPassword) {
            setErrorMsg('Las contraseñas no coinciden. Verifícalas por favor.');
            return;
        }

        setSavingPassword(true);
        try {
            const token = otp.join('');
            await authService.resetPassword({ token, newPassword, confirmPassword });
            
            localStorage.removeItem('resetEmail'); 
            navigate('/login', { state: { successMessage: '¡Tu contraseña ha sido actualizada con éxito! Inicia sesión ahora.' } });
        } catch (error: unknown) {
            if (axios.isAxiosError(error) && error.response?.data) {
                const data = error.response.data;
                if (data.invalid_fields && data.invalid_fields.newPassword) {
                    setErrorMsg(data.invalid_fields.newPassword);
                } else if (data.detail) {
                    setErrorMsg(data.detail);
                } else {
                    setErrorMsg('Ocurrió un error inesperado al guardar la contraseña.');
                }
            } else {
                setErrorMsg('Ocurrió un error de conexión.');
            }
        } finally {
            setSavingPassword(false);
        }
    };

    return { 
        step, setStep, 
        otp, setOtp, 
        newPassword, setNewPassword, 
        confirmPassword, setConfirmPassword, 
        errorMsg, successMsg, verifyingCode, savingPassword, resendLoading, timeLeft, 
        handleResendCode, handleVerifyCode, handleSubmit 
    };
};