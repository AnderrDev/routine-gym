import React, { useState, useEffect } from 'react';
import { CatalogExercise } from '../../../domain/entities/CatalogExercise';
import { db } from '../../persistence/db/db';
import { MobileCard } from './MobileCard';
import { Search, X, Dumbbell } from 'lucide-react';

interface ExerciseSelectorModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (exercise: CatalogExercise) => void;
}

export const ExerciseSelectorModal: React.FC<ExerciseSelectorModalProps> = ({
    isOpen,
    onClose,
    onSelect
}) => {
    const [exercises, setExercises] = useState<CatalogExercise[]>([]);
    const [filteredExercises, setFilteredExercises] = useState<CatalogExercise[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Repository instance removed in favor of local DB
    // const [repository] = useState(() => new NestApiCatalogRepository());

    useEffect(() => {
        if (isOpen && exercises.length === 0) {
            loadExercises();
        }
    }, [isOpen]);

    useEffect(() => {
        if (!searchTerm.trim()) {
            setFilteredExercises(exercises);
        } else {
            const lowerTerm = searchTerm.toLowerCase();
            const filtered = exercises.filter(ex =>
                ex.name.toLowerCase().includes(lowerTerm) ||
                ex.muscle.toLowerCase().includes(lowerTerm)
            );
            setFilteredExercises(filtered);
        }
    }, [searchTerm, exercises]);

    const loadExercises = async () => {
        setIsLoading(true);
        try {
            const localExercises = await db.exercises.toArray();
            const catalogData: CatalogExercise[] = localExercises.map(ex => ({
                id: ex.id,
                name: ex.name,
                muscle: ex.muscleGroup,
                equipment: 'General',
                difficulty: 'Normal'
            }));

            // Sort by name
            catalogData.sort((a, b) => a.name.localeCompare(b.name));

            setExercises(catalogData);
            setFilteredExercises(catalogData);
        } catch (error) {
            console.error('Error loading exercises from DB:', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-gym-dark w-full sm:max-w-lg h-[90vh] sm:h-[85vh] rounded-t-3xl sm:rounded-3xl border-t sm:border border-gym-border shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300">

                {/* Header */}
                <div className="p-4 border-b border-gym-border/50 flex justify-between items-center bg-gym-dark z-10">
                    <div>
                        <h2 className="text-lg font-black text-white italic">CATÁLOGO</h2>
                        <p className="text-gym-text-secondary text-[10px] mt-0.5">Selecciona un ejercicio</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1.5 bg-gym-card hover:bg-gym-border/30 text-gym-text-secondary hover:text-white rounded-full transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Search */}
                <div className="px-4 py-3 bg-gym-dark border-b border-gym-border/30">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gym-text-secondary" />
                        <input
                            type="text"
                            placeholder="Buscar ejercicios..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-gym-card border border-gym-border/50 text-white pl-9 pr-3 py-2.5 rounded-lg focus:outline-none focus:border-gym-accent focus:ring-1 focus:ring-gym-accent/50 transition-all placeholder:text-gym-text-secondary/50 text-xs font-medium"
                            autoFocus
                        />
                    </div>
                </div>

                {/* List */}
                <div className="flex-1 overflow-y-auto p-3 space-y-1.5 bg-gym-dark/50">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-20 space-y-3">
                            <div className="w-8 h-8 border-2 border-gym-accent border-t-transparent rounded-full animate-spin" />
                            <p className="text-gym-text-secondary text-[10px] uppercase tracking-widest font-bold">Cargando...</p>
                        </div>
                    ) : filteredExercises.length > 0 ? (
                        filteredExercises.map((ex) => (
                            <button
                                key={ex.id}
                                onClick={() => onSelect(ex)}
                                className="w-full text-left"
                            >
                                <MobileCard className="p-2.5 hover:border-gym-accent/50 transition-all group">
                                    <div className="flex justify-between items-center">
                                        <div className="flex-1 min-w-0 pr-3">
                                            <h3 className="text-white font-bold text-xs truncate group-hover:text-gym-accent transition-colors">
                                                {ex.name}
                                            </h3>
                                            <div className="flex flex-wrap gap-1.5 mt-1">
                                                <span className="text-[8px] uppercase tracking-wider font-bold text-gym-text bg-gym-dark px-1.5 py-0.5 rounded border border-gym-border/50">
                                                    {ex.muscle}
                                                </span>
                                                <span className="text-[8px] uppercase tracking-wider font-bold text-gym-text-secondary bg-gym-dark/50 px-1.5 py-0.5 rounded border border-gym-border/30">
                                                    {ex.equipment}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="w-6 h-6 rounded-full bg-gym-accent/10 flex items-center justify-center text-gym-accent opacity-0 group-hover:opacity-100 transition-opacity">
                                            <PlusIcon className="w-3.5 h-3.5" />
                                        </div>
                                    </div>
                                </MobileCard>
                            </button>
                        ))
                    ) : (
                        <div className="text-center py-20 opacity-50">
                            <Dumbbell className="w-10 h-10 text-gym-text-secondary mx-auto mb-2" />
                            <p className="text-gym-text-secondary text-xs font-medium">No se encontraron ejercicios</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const PlusIcon = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
);
