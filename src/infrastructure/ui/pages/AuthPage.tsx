import { useState } from 'react';
import { AuthService } from '../../../application/services/AuthService';

interface AuthPageProps {
    onAuthSuccess: () => void;
}

export const AuthPage = ({ onAuthSuccess }: AuthPageProps) => {
    const [isLogin, setIsLogin] = useState(true);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        email: '',
        password: '',
        name: '',
        age: '',
        height: '',
        weight: '',
    });

    const authService = new AuthService();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isLogin) {
                await authService.login(formData.email, formData.password);
            } else {
                await authService.register({
                    ...formData,
                    age: formData.age ? parseInt(formData.age) : undefined,
                    height: formData.height ? parseFloat(formData.height) : undefined,
                    weight: formData.weight ? parseFloat(formData.weight) : undefined,
                });
                await authService.login(formData.email, formData.password);
            }
            onAuthSuccess();
        } catch (err: any) {
            setError(err.message || 'Error en la autenticación');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gym-dark px-4 py-8 relative overflow-hidden">
            {/* Background Orbs */}
            <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-gym-accent/20 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-gym-accent-secondary/15 rounded-full blur-[100px]" />

            <div className="w-full max-w-lg relative">
                {/* Card Container */}
                <div className="bg-gym-card/40 backdrop-blur-xl border border-gym-border/50 rounded-[2.5rem] p-8 sm:p-12 shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden relative group">

                    {/* Subtle top light effect */}
                    <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />

                    <div className="text-center mb-10">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-gym-accent to-gym-accent-secondary rounded-2xl mb-6 shadow-lg shadow-gym-accent/20 animate-bounce-suble">
                            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                        <h1 className="text-5xl font-black text-white tracking-tight mb-3">
                            {isLogin ? 'BIENVENIDO' : 'ÚNETE AL TEAM'}
                        </h1>
                        <p className="text-gym-text-secondary text-lg font-medium">
                            {isLogin ? 'Regresa a tu entrenamiento' : 'Crea tu perfil y empieza a trackear'}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {error && (
                            <div className="bg-gym-accent/10 border border-gym-accent/30 text-gym-accent px-5 py-4 rounded-2xl text-sm font-bold flex items-center animate-shake">
                                <svg className="w-5 h-5 mr-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                                {error}
                            </div>
                        )}

                        <div className="grid grid-cols-1 gap-5">
                            <div className="relative group">
                                <input
                                    type="email"
                                    name="email"
                                    required
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="w-full bg-gym-dark/50 border border-gym-border text-white px-6 py-4 rounded-2xl focus:outline-none focus:border-gym-accent focus:ring-4 focus:ring-gym-accent/10 transition-all peer placeholder-transparent"
                                    placeholder="Email"
                                />
                                <label className="absolute left-6 top-4 text-gym-text-secondary text-sm transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-4 peer-focus:top-[-10px] peer-focus:bg-gym-card peer-focus:px-2 peer-focus:text-gym-accent peer-focus:text-xs">
                                    Email
                                </label>
                            </div>

                            <div className="relative group">
                                <input
                                    type="password"
                                    name="password"
                                    required
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="w-full bg-gym-dark/50 border border-gym-border text-white px-6 py-4 rounded-2xl focus:outline-none focus:border-gym-accent focus:ring-4 focus:ring-gym-accent/10 transition-all peer placeholder-transparent"
                                    placeholder="Contraseña"
                                />
                                <label className="absolute left-6 top-4 text-gym-text-secondary text-sm transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-4 peer-focus:top-[-10px] peer-focus:bg-gym-card peer-focus:px-2 peer-focus:text-gym-accent peer-focus:text-xs">
                                    Contraseña
                                </label>
                            </div>

                            {!isLogin && (
                                <>
                                    <div className="relative group">
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            className="w-full bg-gym-dark/50 border border-gym-border text-white px-6 py-4 rounded-2xl focus:outline-none focus:border-gym-accent focus:ring-4 focus:ring-gym-accent/10 transition-all peer placeholder-transparent"
                                            placeholder="Nombre"
                                        />
                                        <label className="absolute left-6 top-4 text-gym-text-secondary text-sm transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-4 peer-focus:top-[-10px] peer-focus:bg-gym-card peer-focus:px-2 peer-focus:text-gym-accent peer-focus:text-xs">
                                            Nombre Completo
                                        </label>
                                    </div>

                                    <div className="grid grid-cols-3 gap-4">
                                        <div className="bg-gym-dark/30 border border-gym-border rounded-2xl p-3 flex flex-col items-center">
                                            <span className="text-[10px] text-gym-text-secondary font-black uppercase mb-1">Edad</span>
                                            <input
                                                type="number"
                                                name="age"
                                                value={formData.age}
                                                onChange={handleChange}
                                                className="w-full bg-transparent text-center text-white text-xl font-bold focus:outline-none"
                                                placeholder="--"
                                            />
                                        </div>
                                        <div className="bg-gym-dark/30 border border-gym-border rounded-2xl p-3 flex flex-col items-center">
                                            <span className="text-[10px] text-gym-text-secondary font-black uppercase mb-1">Altura (cm)</span>
                                            <input
                                                type="number"
                                                name="height"
                                                value={formData.height}
                                                onChange={handleChange}
                                                className="w-full bg-transparent text-center text-white text-xl font-bold focus:outline-none"
                                                placeholder="--"
                                            />
                                        </div>
                                        <div className="bg-gym-dark/30 border border-gym-border rounded-2xl p-3 flex flex-col items-center">
                                            <span className="text-[10px] text-gym-text-secondary font-black uppercase mb-1">Peso (kg)</span>
                                            <input
                                                type="number"
                                                name="weight"
                                                value={formData.weight}
                                                onChange={handleChange}
                                                className="w-full bg-transparent text-center text-white text-xl font-bold focus:outline-none"
                                                placeholder="--"
                                            />
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full relative group mt-8"
                        >
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-gym-accent to-gym-accent-secondary rounded-2xl blur opacity-30 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
                            <div className="relative bg-gradient-to-r from-gym-accent to-gym-accent-secondary text-white font-black py-5 rounded-2xl flex items-center justify-center tracking-widest uppercase shadow-xl">
                                {loading ? (
                                    <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <>
                                        <span>{isLogin ? 'INICIAR ENTRENAMIENTO' : 'CREAR MI CUENTA'}</span>
                                        <svg className="w-5 h-5 ml-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                        </svg>
                                    </>
                                )}
                            </div>
                        </button>
                    </form>

                    <div className="mt-12 text-center">
                        <button
                            onClick={() => {
                                setIsLogin(!isLogin);
                                setError('');
                            }}
                            className="group text-gym-text-secondary hover:text-white transition-all text-sm font-bold uppercase tracking-wider flex items-center justify-center mx-auto"
                        >
                            <span className="border-b-2 border-gym-border group-hover:border-gym-accent transition-all pb-1">
                                {isLogin ? '¿Nuevo aquí? Regístrate' : '¿Ya eres miembro? Inicia sesión'}
                            </span>
                        </button>
                    </div>
                </div>

                {/* Floating Fitness Motif */}
                <div className="mt-8 text-center opacity-20 pointer-events-none select-none">
                    <p className="text-8xl font-black text-white leading-none">TRAIN</p>
                    <p className="text-8xl font-black text-white leading-none outline-text">HARDER</p>
                </div>
            </div>

            <style>{`
        .outline-text {
          -webkit-text-stroke: 1px rgba(255,255,255,0.5);
          color: transparent;
        }
        @keyframes bounce-suble {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        .animate-bounce-suble {
          animation: bounce-suble 2s infinite ease-in-out;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }
      `}</style>
        </div>
    );
};
