import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { RoutineService } from '../../../application/services/RoutineService';
import { NestApiRoutineRepository } from '../../api/NestApiRoutineRepository';
import { NestApiTrackingRepository } from '../../api/NestApiTrackingRepository';
import { MobileLayout } from '../components/MobileLayout';
import { MobileCard } from '../components/MobileCard';
import { ChevronDown, Calendar as CalendarIcon, Dumbbell } from 'lucide-react';
import { clsx } from 'clsx';

export const HistoryPage = () => {
    const navigate = useNavigate();
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);

    const routineService = new RoutineService(
        new NestApiRoutineRepository(),
        new NestApiTrackingRepository()
    );

    useEffect(() => {
        const loadData = async () => {
            try {
                const data = await routineService.loadHistory();
                setHistory(data);
                if (data.length > 0) {
                    setExpandedSessionId(data[0].id);
                }
            } catch (error) {
                console.error('Error loading history:', error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const toggleExpand = (id: string) => {
        setExpandedSessionId(expandedSessionId === id ? null : id);
    };

    const formatDateShort = (dateString: string) => {
        const date = new Date(dateString);
        return {
            day: date.getDate(),
            month: date.toLocaleDateString('es-ES', { month: 'short' }).toUpperCase(),
            full: date.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' }).toUpperCase()
        };
    };

    return (
        <MobileLayout>
            <div className="mb-6">
                <h1 className="text-2xl font-black italic tracking-tighter text-white">HISTORIAL</h1>
                <p className="text-xs text-gym-text-secondary font-medium tracking-wide">Tus sesiones de entrenamiento pasadas</p>
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                    <div className="w-16 h-16 border-4 border-gym-accent border-t-transparent rounded-full animate-spin mb-4" />
                    <p className="text-gym-text-secondary font-bold uppercase tracking-widest text-xs">Cargando...</p>
                </div>
            ) : history.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-gym-card/20 rounded-3xl border border-gym-border/30">
                    <span className="text-4xl mb-4 grayscale opacity-50">📅</span>
                    <p className="text-gym-text-secondary text-sm font-bold tracking-widest uppercase">Sin registros aún</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {history.map((session) => {
                        const date = formatDateShort(session.date);
                        const isExpanded = expandedSessionId === session.id;
                        const exerciseCount = session.setLogs?.reduce((acc: any, log: any) => {
                            if (!acc.includes(log.exerciseId)) acc.push(log.exerciseId);
                            return acc;
                        }, []).length || 0;

                        return (
                            <MobileCard
                                key={session.id}
                                onClick={() => toggleExpand(session.id)}
                                className={clsx(
                                    "transition-all duration-300 p-0 overflow-hidden",
                                    isExpanded ? "border-gym-accent/50 ring-1 ring-gym-accent/20 bg-gym-card/60" : "hover:border-gym-border/80"
                                )}
                            >
                                <div className="p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="flex flex-col items-center justify-center w-12 h-12 bg-gym-dark/50 rounded-2xl border border-gym-border/50">
                                            <span className="text-xl font-black leading-none text-white">{date.day}</span>
                                            <span className="text-[9px] font-black text-gym-accent leading-none mt-1">{date.month}</span>
                                        </div>
                                        <div>
                                            <h3 className="text-white font-black text-sm uppercase tracking-tight leading-none mb-1.5">
                                                {session.workoutDay?.name || 'ENTRENAMIENTO'}
                                            </h3>
                                            <div className="flex items-center gap-2">
                                                <span className="flex items-center gap-1 text-[10px] text-gym-text-secondary font-bold uppercase tracking-wider bg-gym-dark/30 px-1.5 py-0.5 rounded">
                                                    <Dumbbell className="w-3 h-3" />
                                                    {exerciseCount} Ejercicios
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className={clsx(
                                        "w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 border",
                                        isExpanded ? "bg-gym-accent text-white border-gym-accent rotate-180" : "bg-transparent text-gym-text-secondary border-gym-border/50"
                                    )}>
                                        <ChevronDown className="w-5 h-5" />
                                    </div>
                                </div>

                                {isExpanded && (
                                    <div className="px-4 pb-4 animate-in fade-in slide-in-from-top-2 duration-300">
                                        <div className="space-y-3 pt-3 border-t border-gym-border/30">
                                            {Object.entries(
                                                session.setLogs?.reduce((acc: any, log: any) => {
                                                    const name = log.exercise?.name || 'Ejercicio';
                                                    if (!acc[name]) acc[name] = [];
                                                    acc[name].push(log);
                                                    return acc;
                                                }, {}) || {}
                                            ).map(([name, logs]: [any, any]) => (
                                                <div key={name} className="bg-gym-dark/30 rounded-xl p-3 border border-gym-border/20">
                                                    <div className="flex justify-between items-center mb-2">
                                                        <span className="text-[11px] font-black text-white/90 uppercase tracking-tight">
                                                            {name}
                                                        </span>
                                                        <span className="text-[9px] font-bold text-gym-accent bg-gym-accent/10 px-1.5 py-0.5 rounded uppercase tracking-wider">
                                                            {logs.length} series
                                                        </span>
                                                    </div>
                                                    <div className="flex flex-wrap gap-2">
                                                        {logs.map((log: any, i: number) => (
                                                            <div key={i} className="flex flex-col items-center bg-gym-card border border-gym-border/30 px-2 py-1 rounded-lg min-w-[36px]">
                                                                <span className="text-white font-black text-[10px]">{log.weight}<span className="text-[8px] text-gym-text-secondary ml-0.5">KG</span></span>
                                                                <div className="w-full h-px bg-gym-border/30 my-0.5" />
                                                                <span className="text-gym-accent-secondary font-bold text-[9px]">{log.reps}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </MobileCard>
                        );
                    })}
                </div>
            )}
        </MobileLayout>
    );
};
