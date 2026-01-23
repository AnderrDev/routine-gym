import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AuthService } from '../../../application/services/AuthService';

const registerSchema = z.object({
    email: z.string().email('Email inválido'),
    password: z.string().min(4, 'La contraseña debe tener al menos 4 caracteres'),
    name: z.string().min(2, 'El nombre es obligatorio'),
    age: z.string().transform((v) => parseInt(v, 10)).pipe(z.number().min(10, 'Edad inválida').max(100, 'Edad inválida')),
    height: z.string().transform((v) => parseFloat(v)).pipe(z.number().min(50, 'Altura inválida').max(250, 'Altura inválida')),
    weight: z.string().transform((v) => parseFloat(v)).pipe(z.number().min(20, 'Peso inválido').max(300, 'Peso inválida')).optional(),
});

type RegisterFormData = z.infer<typeof registerSchema>;

export const RegisterPage = () => {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [apiError, setApiError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const authService = new AuthService();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema) as any,
    });

    const onSubmit = async (data: any) => {
        setApiError('');
        setSubmitting(true);
        try {
            await authService.register(data);
            await authService.login(data.email, data.password);
            navigate('/', { replace: true });
        } catch (err: any) {
            setApiError(err.message || 'Error en la conexión con el servidor');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gym-dark via-[#0d0d0d] to-black px-4 py-12 font-sans antialiased text-slate-200 relative overflow-hidden">
            {/* Animated background gradient orbs */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-gym-accent/5 rounded-full blur-3xl animate-pulse" />
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gym-accent-secondary/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
            </div>

            <div className="w-full max-w-md relative z-10">
                {/* Header */}
                <div className="text-center mb-10 animate-fade-in">
                    <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-gradient-to-br from-gym-accent/15 to-gym-accent-secondary/10 border border-gym-accent/20 mb-6 backdrop-blur-sm shadow-2xl shadow-gym-accent/5">
                        <svg className="w-10 h-10 text-gym-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                        </svg>
                    </div>
                    <h1 className="text-4xl font-bold tracking-tight text-white mb-3 bg-gradient-to-r from-white via-gym-text to-slate-300 bg-clip-text text-transparent">
                        Únete Ahora
                    </h1>
                    <p className="text-slate-400 text-sm font-medium">
                        Crea tu cuenta y comienza tu transformación
                    </p>
                </div>

                {/* Card */}
                <div className="bg-gradient-to-br from-[#1a1a1a]/90 to-[#141414]/90 border border-slate-800/80 rounded-3xl p-8 shadow-2xl backdrop-blur-xl animate-slide-up">
                    {apiError && (
                        <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-red-500/10 to-red-600/10 border border-red-500/30 text-red-400 text-sm font-medium flex items-start gap-3 animate-shake">
                            <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>{apiError}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        {/* Email Field */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                                Email
                            </label>
                            <input
                                {...register('email')}
                                type="email"
                                placeholder="tu@email.com"
                                className={`w-full bg-[#0d0d0d]/50 border ${errors.email ? 'border-red-500/50 focus:border-red-500' : 'border-gym-border focus:border-gym-accent/50'} text-slate-100 px-4 py-3 rounded-xl focus:outline-none transition-all placeholder:text-slate-600 text-sm font-medium shadow-inner`}
                            />
                            {errors.email && <span className="text-xs text-red-400 ml-1 flex items-center gap-1">
                                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                                {errors.email.message as string}
                            </span>}
                        </div>

                        {/* Password Field */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                                Contraseña
                            </label>
                            <div className="relative">
                                <input
                                    {...register('password')}
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="••••••••"
                                    className={`w-full bg-[#0d0d0d]/50 border ${errors.password ? 'border-red-500/50 focus:border-red-500' : 'border-gym-border focus:border-gym-accent/50'} text-slate-100 px-4 py-3 rounded-xl focus:outline-none transition-all placeholder:text-slate-600 text-sm font-medium shadow-inner pr-12`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors p-1.5 rounded-lg hover:bg-slate-800/50"
                                >
                                    {showPassword ? (
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                                        </svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                            {errors.password && <span className="text-xs text-red-400 ml-1 flex items-center gap-1">
                                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                                {errors.password.message as string}
                            </span>}
                        </div>

                        {/* Name Field */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                Nombre Completo
                            </label>
                            <input
                                {...register('name')}
                                type="text"
                                placeholder="Tu nombre"
                                className={`w-full bg-[#0d0d0d]/50 border ${errors.name ? 'border-red-500/50 focus:border-red-500' : 'border-gym-border focus:border-gym-accent/50'} text-slate-100 px-4 py-3 rounded-xl focus:outline-none transition-all placeholder:text-slate-600 text-sm font-medium shadow-inner`}
                            />
                            {errors.name && <span className="text-xs text-red-400 ml-1 flex items-center gap-1">
                                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                                {errors.name.message as string}
                            </span>}
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-3 gap-3">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider text-center block">Edad</label>
                                <input
                                    {...register('age')}
                                    type="number"
                                    placeholder="25"
                                    className={`w-full bg-[#0d0d0d]/50 border ${errors.age ? 'border-red-500/50' : 'border-gym-border'} text-slate-100 px-3 py-3 rounded-xl focus:outline-none focus:border-gym-accent/50 transition-all text-center text-sm font-bold shadow-inner`}
                                />
                                {errors.age && <span className="text-[10px] text-red-400 text-center block">{errors.age.message as string}</span>}
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider text-center block">Altura</label>
                                <input
                                    {...register('height')}
                                    type="number"
                                    step="0.1"
                                    placeholder="175"
                                    className={`w-full bg-[#0d0d0d]/50 border ${errors.height ? 'border-red-500/50' : 'border-gym-border'} text-slate-100 px-3 py-3 rounded-xl focus:outline-none focus:border-gym-accent/50 transition-all text-center text-sm font-bold shadow-inner`}
                                />
                                {errors.height && <span className="text-[10px] text-red-400 text-center block">{errors.height.message as string}</span>}
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider text-center block">Peso</label>
                                <input
                                    {...register('weight')}
                                    type="number"
                                    step="0.1"
                                    placeholder="75"
                                    className={`w-full bg-[#0d0d0d]/50 border ${errors.weight ? 'border-red-500/50' : 'border-gym-border'} text-slate-100 px-3 py-3 rounded-xl focus:outline-none focus:border-gym-accent/50 transition-all text-center text-sm font-bold shadow-inner`}
                                />
                                {errors.weight && <span className="text-[10px] text-red-400 text-center block">{errors.weight.message as string}</span>}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full bg-gradient-to-r from-gym-accent to-gym-accent-secondary hover:from-gym-accent/90 hover:to-gym-accent-secondary/90 text-white font-bold py-4 rounded-xl transition-all shadow-xl shadow-gym-accent/20 hover:shadow-2xl hover:shadow-gym-accent/30 active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 mt-6 text-sm tracking-wide uppercase flex items-center justify-center gap-2 group"
                        >
                            {submitting ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    <span>Creando cuenta...</span>
                                </>
                            ) : (
                                <>
                                    <span>Crear Cuenta</span>
                                    <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                    </svg>
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 text-center">
                        <Link
                            to="/login"
                            className="text-sm text-slate-400 hover:text-white transition-colors font-medium inline-flex items-center gap-2 group"
                        >
                            <span>¿Ya tienes cuenta?</span>
                            <span className="underline underline-offset-4 group-hover:underline-offset-8 transition-all">Inicia sesión aquí</span>
                        </Link>
                    </div>
                </div>

                {/* Footer info */}
                <div className="mt-12 text-center text-slate-600 text-xs font-bold tracking-widest uppercase">
                    <div className="flex items-center justify-center gap-2">
                        <div className="w-8 h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent" />
                        <span>Gym Routine Pro</span>
                        <div className="w-8 h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent" />
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes slide-up {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-5px); }
                    75% { transform: translateX(5px); }
                }
                .animate-fade-in {
                    animation: fade-in 0.6s ease-out;
                }
                .animate-slide-up {
                    animation: slide-up 0.6s ease-out 0.2s both;
                }
                .animate-shake {
                    animation: shake 0.4s ease-in-out;
                }
            `}</style>
        </div>
    );
};
