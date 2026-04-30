import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/auth.service'; 
import axios from 'axios';

export const useForgotPasswordForm = () => {
    const [email, setEmail] = useState<string>('');
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    
    const navigate = useNavigate();

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMsg(null);
        setSuccessMsg(null);
        setLoading(true);
        
        try {
            await authService.forgotPassword({ email });
            localStorage.setItem('resetEmail', email); 
            
            setSuccessMsg('Código enviado exitosamente a tu correo.');
            setTimeout(() => navigate('/reset-password'), 3000); 
        } catch (error: unknown) {
            if (axios.isAxiosError(error) && error.response?.data?.detail) {
                setErrorMsg(error.response.data.detail);
            } else {
                setErrorMsg('Ocurrió un error al intentar enviar el correo.');
            }
        } finally {
            setLoading(false);
        }
    };

    return { email, setEmail, successMsg, errorMsg, loading, handleSubmit };
};