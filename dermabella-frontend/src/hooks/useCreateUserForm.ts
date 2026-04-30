import { useState, type ChangeEvent, type FormEvent } from 'react';
import { userService } from '../services/user.service';
import type { UserCreateRequest} from '../types/user.types';
import axios from 'axios';

export const useCreateUserForm = (onSuccess: () => void) => {
    const [formData, setFormData] = useState<UserCreateRequest>({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'ADMIN' 
    });
    
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMsg(null);

        if (formData.password !== formData.confirmPassword) {
            setErrorMsg("Las contraseñas no coinciden.");
            return;
        }

        const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&_-]{8,}$/;
        if (formData.password && !passwordRegex.test(formData.password)) {
            setErrorMsg("La contraseña debe tener 8 caracteres, letras y al menos un número.");
            return;
        }

        setLoading(true);
        try {
            await userService.createUser(formData);
            
            setFormData({ name: '', email: '', password: '', confirmPassword: '', role: 'ADMIN' });
            onSuccess();
            
        } catch (error: unknown) {
            if (axios.isAxiosError(error) && error.response?.data) {
                const data = error.response.data;
                if (data.invalid_fields) {
                    const firstError = Object.values(data.invalid_fields)[0] as string;
                    setErrorMsg(firstError);
                } else if (data.detail) {
                    setErrorMsg(data.detail);
                } else {
                    setErrorMsg('Error al intentar crear el usuario.');
                }
            } else {
                setErrorMsg('Error de conexión con el servidor.');
            }
        } finally {
            setLoading(false);
        }
    };

    return { formData, handleChange, handleSubmit, loading, errorMsg };
};