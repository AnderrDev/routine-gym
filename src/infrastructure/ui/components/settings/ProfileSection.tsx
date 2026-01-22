import { useState } from 'react';
import { AuthUser } from '../../../../application/services/AuthService';
import { Edit2, Save, LogOut } from 'lucide-react';

interface ProfileSectionProps {
    user: AuthUser | null;
    onLogout: () => void;
}

export const ProfileSection = ({ user, onLogout }: ProfileSectionProps) => {
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        age: user?.age || '',
        height: user?.height || '',
        weight: user?.weight || '',
        goal: user?.goal || '',
        experienceLevel: user?.experienceLevel || '',
        trainingMonths: user?.trainingMonths || ''
    });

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
                    className="w-full py-2 flex items-center justify-center gap-2 text-red-400 hover:bg-red-400/10 rounded-xl transition-colors text-xs font-bold"
                >
                    <LogOut className="w-3.5 h-3.5" />
                    Cerrar Sesión
                </button>
            </div>
        </div>
    );
};
