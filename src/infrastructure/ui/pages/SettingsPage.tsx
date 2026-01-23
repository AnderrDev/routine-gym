import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MobileLayout } from '../components/MobileLayout';
import { ProfileSection } from '../components/settings/ProfileSection';
import { RoutineSettingsSection } from '../components/settings/RoutineSettingsSection';
import { AuthService } from '../../../application/services/AuthService';
import { RoutineService } from '../../../application/services/RoutineService';
import { NestApiRoutineRepository } from '../../api/NestApiRoutineRepository';
import { NestApiTrackingRepository } from '../../api/NestApiTrackingRepository';
import { WeeklyRoutine } from '../../../domain/entities/WeeklyRoutine';
import { RoutineWizardModal } from '../components/RoutineWizardModal';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const SettingsPage = () => {
    const navigate = useNavigate();
    const authService = new AuthService();
    const user = authService.getCurrentUser();

    const [routine, setRoutine] = useState<WeeklyRoutine | null>(null);
    const [isWizardOpen, setIsWizardOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // Services initialization
    const repository = new NestApiRoutineRepository();
    const trackingRepository = new NestApiTrackingRepository();
    const routineService = new RoutineService(repository, trackingRepository);

    useEffect(() => {
        loadRoutine();
    }, []);

    const loadRoutine = async () => {
        setIsLoading(true);
        const loadedRoutine = await routineService.loadRoutine();
        setRoutine(loadedRoutine);
        setIsLoading(false);
    };

    const handleLogout = () => {
        authService.logout();
        navigate('/auth', { replace: true });
    };

    const handleDeleteRoutine = async () => {
        if (!routine?.id) return;
        if (confirm('¿Estás seguro de que quieres eliminar tu rutina actual?')) {
            await routineService.deleteRoutine(routine.id);
            setRoutine(null);
        }
    };

    const handleGenerateRoutine = async (config: { trainingDays: number; goal: string; experienceLevel: string }) => {
        if (!user?.id) return;
        try {
            const suggestedRoutine = await routineService.generateRoutine(user.id, config);
            setRoutine(suggestedRoutine);
            setIsWizardOpen(false);
        } catch (error) {
            console.error('Error al generar:', error);
        }
    };

    return (
        <MobileLayout>
            <div className="space-y-6 pb-20 pt-2 animate-in fade-in duration-500">
                <div className="flex items-center justify-between mb-2">
                    <h1 className="text-2xl font-black italic text-white">AJUSTES</h1>
                </div>

                {isLoading ? (
                    <LoadingSpinner message="Cargando perfil..." />
                ) : (
                    <>
                        <ProfileSection user={user} onLogout={handleLogout} />

                        <RoutineSettingsSection
                            routine={routine}
                            onDelete={handleDeleteRoutine}
                        />

                        <div className="text-center pt-8">
                            <p className="text-[10px] text-gym-text-secondary/50 font-mono">
                                GYM APP v1.0.0
                            </p>
                        </div>
                    </>
                )}
            </div>

            <RoutineWizardModal
                isOpen={isWizardOpen}
                onClose={() => setIsWizardOpen(false)}
                onGenerate={handleGenerateRoutine}
                initialData={{
                    goal: user?.goal || undefined,
                    experienceLevel: user?.experienceLevel || undefined
                }}
            />
        </MobileLayout>
    );
};
