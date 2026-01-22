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
        <div className="min-h-screen flex items-center justify-center bg-[#0d0d0d] px-4 font-sans antialiased text-slate-200">
            <div className="w-full max-w-md">
                {/* Header */}
                <div className="text-center mb-10">
                    <div className="inline-block p-3 rounded-2xl bg-slate-800/50 border border-slate-700/50 mb-6">
                        <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-light tracking-tight text-white mb-2">
                        Crear Cuenta
                    </h1>
                    <p className="text-slate-400 text-sm">
                        Completa tus datos para comenzar
                    </p>
                </div>

                {/* Card */}
                <div className="bg-[#141414] border border-slate-800/80 rounded-3xl p-8 shadow-sm">
                    {apiError && (
                        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium flex items-start gap-3">
                            <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {apiError}
                        </div>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        {/* Email Field */}
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Email</label>
                            <input
                                {...register('email')}
                                type="email"
                                placeholder="ejemplo@correo.com"
                                className={`w-full bg-[#1a1a1a] border ${errors.email ? 'border-red-500/50' : 'border-slate-800'} text-slate-200 px-4 py-3 rounded-xl focus:outline-none focus:border-slate-600 transition-colors placeholder:text-slate-700 text-[14px]`}
                            />
                            {errors.email && <span className="text-[10px] text-red-500 ml-1">{errors.email.message as string}</span>}
                        </div>

                        {/* Password Field */}
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Contraseña</label>
                            <div className="relative">
                                <input
                                    {...register('password')}
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="••••••••"
                                    className={`w-full bg-[#1a1a1a] border ${errors.password ? 'border-red-500/50' : 'border-slate-800'} text-slate-200 px-4 py-3 rounded-xl focus:outline-none focus:border-slate-600 transition-colors placeholder:text-slate-700 text-[14px]`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400 transition-colors p-1"
                                >
                                    {showPassword ? (
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                                        </svg>
                                    ) : (
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                            {errors.password && <span className="text-[10px] text-red-500 ml-1">{errors.password.message as string}</span>}
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Nombre Completo</label>
                            <input
                                {...register('name')}
                                type="text"
                                placeholder="Tu nombre"
                                className={`w-full bg-[#1a1a1a] border ${errors.name ? 'border-red-500/50' : 'border-slate-800'} text-slate-200 px-4 py-3 rounded-xl focus:outline-none focus:border-slate-600 transition-colors placeholder:text-slate-700 text-[14px]`}
                            />
                            {errors.name && <span className="text-[10px] text-red-500 ml-1">{errors.name.message as string}</span>}
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Edad</label>
                                <input
                                    {...register('age')}
                                    type="number"
                                    placeholder="25"
                                    className={`w-full bg-[#1a1a1a] border ${errors.age ? 'border-red-500/50' : 'border-slate-800'} text-slate-200 px-4 py-3 rounded-xl focus:outline-none focus:border-slate-600 transition-colors text-center text-[14px]`}
                                />
                                {errors.age && <span className="text-[10px] text-red-500">{errors.age.message as string}</span>}
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Altura</label>
                                <input
                                    {...register('height')}
                                    type="number"
                                    step="0.1"
                                    placeholder="175"
                                    className={`w-full bg-[#1a1a1a] border ${errors.height ? 'border-red-500/50' : 'border-slate-800'} text-slate-200 px-4 py-3 rounded-xl focus:outline-none focus:border-slate-600 transition-colors text-center text-[14px]`}
                                />
                                {errors.height && <span className="text-[10px] text-red-500">{errors.height.message as string}</span>}
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Peso (kg)</label>
                                <input
                                    {...register('weight')}
                                    type="number"
                                    step="0.1"
                                    placeholder="75"
                                    className={`w-full bg-[#1a1a1a] border ${errors.weight ? 'border-red-500/50' : 'border-slate-800'} text-slate-200 px-4 py-3 rounded-xl focus:outline-none focus:border-slate-600 transition-colors text-center text-[14px]`}
                                />
                                {errors.weight && <span className="text-[10px] text-red-500">{errors.weight.message as string}</span>}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full bg-slate-100 hover:bg-white text-black font-semibold py-3.5 rounded-xl transition-all shadow-lg active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 mt-4 text-[14px]"
                        >
                            {submitting ? (
                                <div className="flex items-center justify-center gap-2">
                                    <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                                    <span>Cargando...</span>
                                </div>
                            ) : (
                                'Registrarse'
                            )}
                        </button>
                    </form>

                    <div className="mt-8 text-center">
                        <Link
                            to="/login"
                            className="text-xs text-slate-500 hover:text-slate-300 transition-colors underline underline-offset-4"
                        >
                            ¿Ya tienes cuenta? Inicia sesión aquí
                        </Link>
                    </div>
                </div>

                {/* Footer info */}
                <div className="mt-12 text-center text-slate-700 text-[11px] font-medium tracking-wide">
                    GYM ROUTINE PRO &bull; SISTEMA DE GESTIÓN DE ENTRENAMIENTO
                </div>
            </div >
        </div >
    );
};
