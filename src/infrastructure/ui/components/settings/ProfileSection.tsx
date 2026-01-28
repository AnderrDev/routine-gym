import { seedDatabase } from '../../../persistence/seeder';
import { useState, useEffect } from 'react';
import { AuthUser } from '../../../../application/services/AuthService';
import { Edit2, Save, LogOut, Flame, Calendar, TrendingUp } from 'lucide-react';
import { TrainingStatsService } from '../../../../application/services/TrainingStatsService';

interface ProfileSectionProps {
    user: AuthUser | null;
    onLogout: () => void;
}

export const ProfileSection = ({ user, onLogout }: ProfileSectionProps) => {
    const [isEditing, setIsEditing] = useState(false);
    const [isLoadingStats, setIsLoadingStats] = useState(true);
    const [trainingStats, setTrainingStats] = useState({
        totalDays: 0,
        streak: 0,
        monthlyDays: 0
    });
    const [formData, setFormData] = useState({
        name: user?.name || '',
        age: user?.age || '',
        height: user?.height || '',
        weight: user?.weight || '',
        goal: user?.goal || '',
        experienceLevel: user?.experienceLevel || '',
        trainingMonths: user?.trainingMonths || ''
    });

    useEffect(() => {
        const loadStats = async () => {
            setIsLoadingStats(true);
            const statsService = new TrainingStatsService();
            const [totalDays, streak, monthlyStats] = await Promise.all([
                statsService.getTotalTrainingDays(),
                statsService.getCurrentStreak(),
                statsService.getMonthlyStats()
            ]);

            setTrainingStats({
                totalDays,
                streak,
                monthlyDays: monthlyStats.daysThisMonth
            });
            setIsLoadingStats(false);
        };

        loadStats();
    }, []);

    const handleChange = (field: string, value: string | number) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = () => {
        // TODO: Implement user update API
        setIsEditing(false);
    };

    if (!user) return null;

    const InputField = ({ label, value, field, type = 'text', placeholder = '' }: any) => (
        <div className="space-y-1">
            <label className="text-xs text-gym-text-secondary uppercase font-bold tracking-wider">{label}</label>
            {isEditing ? (
                <input
                    type={type}
                    value={value}
                    onChange={(e) => handleChange(field, type === 'number' ? Number(e.target.value) : e.target.value)}
                    placeholder={placeholder}
                    className="w-full bg-gym-dark border border-gym-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gym-accent transition-colors"
                />
            ) : (
                <div className="text-white font-medium text-sm h-[38px] flex items-center">
                    {value || <span className="text-gym-text-secondary italic">No definido</span>}
                </div>
            )}
        </div>
    );

    return (
        <div className="space-y-4">
            {/* Training Stats Cards */}
            <div className="grid grid-cols-3 gap-2">
                {isLoadingStats ? (
                    // Skeleton loaders
                    <>
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="bg-gym-card/50 border border-gym-border rounded-xl p-3 animate-pulse">
                                <div className="h-4 w-4 bg-gym-border rounded mx-auto mb-2" />
                                <div className="h-8 w-12 bg-gym-border rounded mx-auto mb-1" />
                                <div className="h-2 w-16 bg-gym-border rounded mx-auto" />
                            </div>
                        ))}
                    </>
                ) : (
                    <>
                        <div className="bg-gradient-to-br from-gym-accent/10 to-gym-accent/5 border border-gym-accent/20 rounded-xl p-3 text-center">
                            <div className="flex items-center justify-center mb-1">
                                <Calendar className="w-4 h-4 text-gym-accent" />
                            </div>
                            <div className="text-2xl font-black text-white">{trainingStats.totalDays}</div>
                            <div className="text-[9px] text-gym-text-secondary uppercase font-bold tracking-wide">Días Total</div>
                        </div>

                        <div className="bg-gradient-to-br from-orange-500/10 to-orange-500/5 border border-orange-500/20 rounded-xl p-3 text-center">
                            <div className="flex items-center justify-center mb-1">
                                <Flame className="w-4 h-4 text-orange-500" />
                            </div>
                            <div className="text-2xl font-black text-white">{trainingStats.streak}</div>
                            <div className="text-[9px] text-gym-text-secondary uppercase font-bold tracking-wide">Racha</div>
                        </div>

                        <div className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border border-blue-500/20 rounded-xl p-3 text-center">
                            <div className="flex items-center justify-center mb-1">
                                <TrendingUp className="w-4 h-4 text-blue-500" />
                            </div>
                            <div className="text-2xl font-black text-white">{trainingStats.monthlyDays}</div>
                            <div className="text-[9px] text-gym-text-secondary uppercase font-bold tracking-wide">Este Mes</div>
                        </div>
                    </>
                )}
            </div>

            {/* Profile Card */}
            <div className="bg-gym-card border border-gym-border rounded-2xl p-5 space-y-6">
                {/* Header: Avatar & Main Info */}
                <div className="flex items-center gap-4 border-b border-gym-border/30 pb-4">
                    <div className="w-16 h-16 rounded-full bg-gym-accent/10 border border-gym-accent/30 flex items-center justify-center text-xl font-black text-gym-accent shrink-0">
                        {(user.name || 'U').charAt(0).toUpperCase()}
                    </div>

                    <div className="flex-1 min-w-0">
                        {isEditing ? (
                            <input
                                value={formData.name}
                                onChange={(e) => handleChange('name', e.target.value)}
                                className="w-full bg-gym-dark border border-gym-border rounded px-2 py-1 text-white font-bold mb-1 focus:outline-none focus:border-gym-accent"
                                placeholder="Tu nombre"
                            />
                        ) : (
                            <h2 className="text-lg font-bold text-white truncate">{formData.name}</h2>
                        )}
                        <p className="text-xs text-gym-text-secondary truncate">{user.email}</p>
                    </div>

                    <button
                        onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                        className={`p-2 rounded-lg transition-colors ${isEditing ? 'bg-gym-accent text-black hover:bg-gym-accent/90' : 'text-gym-text-secondary hover:text-white bg-gym-dark'}`}
                    >
                        {isEditing ? <Save className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
                    </button>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-4">
                    <InputField label="Edad" value={formData.age} field="age" type="number" placeholder="25" />
                    <InputField label="Peso (kg)" value={formData.weight} field="weight" type="number" placeholder="75" />
                    <InputField label="Altura (cm)" value={formData.height} field="height" type="number" placeholder="180" />
                    <InputField label="Meses Entrenando" value={formData.trainingMonths} field="trainingMonths" type="number" placeholder="12" />
                </div>

                {/* Full Width Fields */}
                <div className="space-y-4">
                    <InputField label="Objetivo" value={formData.goal} field="goal" placeholder="Ganar masa muscular..." />
                    <InputField label="Nivel de Experiencia" value={formData.experienceLevel} field="experienceLevel" placeholder="Intermedio" />
                </div>

                <div className="pt-2 border-t border-gym-border/30">
                    <button
                        onClick={onLogout}
                        className="w-full bg-gym-card border border-gym-border text-red-400 font-bold py-3.5 rounded-xl uppercase tracking-wider text-xs active:scale-95 transition-all flex items-center justify-center gap-2"
                    >
                        <LogOut className="w-4 h-4" />
                        Cerrar Sesión
                    </button>

                    {/* Dev Tools */}
                    <div className="pt-4 mt-4 border-t border-gym-border/30">
                        <p className="text-[10px] text-gym-text-secondary uppercase tracking-widest font-bold mb-2 text-center">Rutina Inicial</p>
                        <button
                            onClick={async () => {
                                if (confirm('⚠️ Esto cargará la rutina de 7 días (Push/Pull/Legs completa). ¿Continuar?')) {
                                    await seedDatabase();
                                    window.location.reload();
                                }
                            }}
                            className="w-full bg-gym-accent/10 border border-gym-accent/30 text-gym-accent font-bold py-2.5 rounded-xl text-xs active:scale-95 transition-all hover:bg-gym-accent/20"
                        >
                            📋 Cargar Rutina de 7 Días
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
