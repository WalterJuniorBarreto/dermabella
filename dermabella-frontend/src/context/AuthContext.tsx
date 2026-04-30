import { createContext, useState, useContext } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios'; 
import api from '../api/axios'; 
import type { User, LoginRequest } from '../types/auth.types'; 

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (credentials: LoginRequest) => Promise<boolean>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth debe ser usado dentro de un AuthProvider");
    }
    return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const navigate = useNavigate(); 

    const [user, setUser] = useState<User | null>(() => {
        const savedUser = localStorage.getItem('user');
        return savedUser ? JSON.parse(savedUser) : null;
    });
    
    const [loading, setLoading] = useState<boolean>(false);

    const login = async (credentials: LoginRequest): Promise<boolean> => {
        try {
            setLoading(true);
            
            const response = await api.post<User>('/auth/login', credentials);
            
            const userData = response.data;
            
            setUser(userData); 
            localStorage.setItem('user', JSON.stringify(userData)); 
            
           
            
            return true;
        } catch (error: unknown) {
            if (axios.isAxiosError(error)) {
                console.error("Error en login:", error.response?.data || error.message);
            } else {
                console.error("Error inesperado:", error);
            }
            throw error; 
        } finally {
            setLoading(false);
        }
    };

    const logout = async (): Promise<void> => {
        try {
            await api.post('/auth/logout');
        } catch (error) {
            console.error("Error al notificar al backend el cierre de sesión", error);
        } finally {
            setUser(null);
            
            localStorage.removeItem('user');
            localStorage.removeItem('token');
            localStorage.removeItem('userRole');
            localStorage.removeItem('resetEmail');
            
            navigate('/login', { replace: true });
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};