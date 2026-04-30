import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLoginForm } from '../hooks/useLoginForm';
import { Alert } from '../components/ui/Alert'; 
import { Input } from '../components/ui/Input'; 
import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Login() {
    const { email, setEmail, password, setPassword, error, loading, handleSubmit } = useLoginForm();

    const location = useLocation();
    const navigate = useNavigate();
    const [successMsg, setSuccessMsg] = useState<string | null>(location.state?.successMessage || null);

    useEffect(() => {
        if (location.state?.successMessage) {
            navigate('/login', { replace: true, state: {} });
            setTimeout(() => setSuccessMsg(null), 5000); 
        }
    }, [location.state, navigate]);

    const brandColor = "text-[#c9707e]"; 
    const brandBg = "bg-[#c9707e] hover:bg-[#b05f6b]"; 

    return (
        <div className="min-h-screen flex bg-[#fdfbfb]">
            
            <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:flex-none lg:w-150 xl:w-175 z-10 relative bg-white shadow-2xl lg:shadow-none">
                
                <div className="mx-auto w-full max-w-sm lg:max-w-md animate-in fade-in zoom-in-95 duration-500">
                    
                    <div className="text-center mb-10">
                        <h2 className={`text-4xl font-extrabold ${brandColor} tracking-tight`}>
                            Dermabella
                        </h2>
                        <p className="mt-2 text-sm text-gray-500">
                            Panel de Control de Inventario
                        </p>
                    </div>

                    {successMsg && (
                        <div className="mb-6 animate-in fade-in slide-in-from-top-2 duration-300">
                            <Alert type="success" message={successMsg} />
                        </div>
                    )}

                    {error && (
                        <div className="mb-6 animate-in fade-in slide-in-from-top-2 duration-300">
                            <Alert type="error" message={error} />
                        </div>
                    )}
                    

                    <form onSubmit={handleSubmit} className="space-y-6">
                        
                        <Input 
                            label="Correo Electrónico"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@dermabella.com"
                            disabled={loading}
                        />

                        <Input 
                            label="Contraseña"
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            disabled={loading}
                        />

                        <div className="flex items-center justify-end">
                            <Link 
                                to="/forgot-password" 
                                className={`text-sm font-semibold ${brandColor} hover:text-[#b05f6b] transition-colors`}
                            >
                                ¿Olvidaste tu contraseña?
                            </Link>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full flex justify-center items-center py-3 px-4 rounded-xl shadow-md text-sm font-semibold text-white transition-all transform active:scale-[0.98] ${brandBg} disabled:opacity-70 disabled:cursor-not-allowed`}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5" />
                                    Ingresando...
                                </>
                            ) : 'Iniciar Sesión'}
                        </button>
                    </form>
                </div>
            </div>

            <div className="hidden lg:block relative flex-1">
                <img
                    className="absolute inset-0 h-full w-full object-cover"
                    src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?q=80&w=2070&auto=format&fit=crop"
                    alt="Dermabella Clínica"
                />
                <div className="absolute inset-0 bg-[#c9707e]/20 mix-blend-multiply"></div>
                <div className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent"></div>
            </div>
        </div>
    );
}