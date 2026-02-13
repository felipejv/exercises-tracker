import React, { useState } from 'react';
import { EXERCISE_CATEGORIES } from '../utils/mappings';
import { X, Plus } from 'lucide-react';

interface EntryFormProps {
    onClose: () => void;
    onSuccess: () => void;
}

const EntryForm: React.FC<EntryFormProps> = ({ onClose, onSuccess }) => {
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedExercises, setSelectedExercises] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const exerciseList = Object.keys(EXERCISE_CATEGORIES);

    const toggleExercise = (ex: string) => {
        if (selectedExercises.includes(ex)) {
            setSelectedExercises(selectedExercises.filter(e => e !== ex));
        } else {
            setSelectedExercises([...selectedExercises, ex]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedExercises.length === 0) return;

        setIsSubmitting(true);
        // Ajust to avoid timezone issues when saving YYYY-MM-DD
        const payload = {
            date: date,
            exercises: selectedExercises.map(name => ({
                name,
                category: EXERCISE_CATEGORIES[name]
            }))
        };

        try {
            const res = await fetch('/api/entry', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                onSuccess();
                onClose();
            } else {
                console.error("Failed to save entry");
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
                <div className="p-6 border-b border-gray-800 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-white">Registrar Actividad</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto flex-1">
                    <form id="entry-form" onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Fecha</label>
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-4">Ejercicios Realizados</label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {exerciseList.map(ex => (
                                    <div
                                        key={ex}
                                        onClick={() => toggleExercise(ex)}
                                        className={`p-3 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${selectedExercises.includes(ex)
                                            ? 'bg-blue-600/20 border-blue-500 text-blue-200'
                                            : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-750'
                                            }`}
                                    >
                                        <span className="text-sm">{ex}</span>
                                        {selectedExercises.includes(ex) && <Plus className="w-4 h-4" />}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </form>
                </div>

                <div className="p-6 border-t border-gray-800 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg bg-gray-800 text-white hover:bg-gray-700 transition"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        form="entry-form"
                        disabled={isSubmitting || selectedExercises.length === 0}
                        className="px-6 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? 'Guardando...' : 'Guardar Progreso'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EntryForm;
