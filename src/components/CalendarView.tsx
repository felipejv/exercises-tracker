import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ArrowLeft, Calendar as CalendarIcon } from 'lucide-react';
import {
    startOfMonth,
    endOfMonth,
    eachDayOfInterval,
    format,
    isSameDay,
    isToday,
    addMonths,
    subMonths,
    parseISO,
    getDay
} from 'date-fns';
import { es } from 'date-fns/locale';
import { EXERCISE_CATEGORIES, COLOR_PALETTE } from '../utils/mappings';

interface Exercise {
    name: string;
    category: string;
}

interface DailyRecord {
    date: string;
    exercises: Exercise[];
}

interface CalendarViewProps {
    data: DailyRecord[];
    onBack: () => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ data, onBack }) => {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

    // Create a map for quick lookup of exercises by date
    const exercisesByDate = useMemo(() => {
        const map = new Map<string, DailyRecord>();
        data.forEach(record => {
            map.set(record.date, record);
        });
        return map;
    }, [data]);

    // Get all days in the current month
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

    // Calculate padding days for the calendar grid
    const startDayOfWeek = getDay(monthStart); // 0 = Sunday
    const paddingDays = Array(startDayOfWeek).fill(null);

    // Get exercises for selected date
    const selectedDateExercises = selectedDate
        ? exercisesByDate.get(format(selectedDate, 'yyyy-MM-dd'))
        : null;

    const handlePreviousMonth = () => {
        setCurrentMonth(subMonths(currentMonth, 1));
        setSelectedDate(null);
    };

    const handleNextMonth = () => {
        setCurrentMonth(addMonths(currentMonth, 1));
        setSelectedDate(null);
    };

    const handleDateClick = (date: Date) => {
        const dateStr = format(date, 'yyyy-MM-dd');
        if (exercisesByDate.has(dateStr)) {
            setSelectedDate(date);
        }
    };

    // Group exercises by category for selected date
    const exercisesByCategory = useMemo(() => {
        if (!selectedDateExercises) return {};

        const grouped: Record<string, Exercise[]> = {};
        selectedDateExercises.exercises.forEach(ex => {
            const category = EXERCISE_CATEGORIES[ex.name] || 'Otros';
            if (!grouped[category]) {
                grouped[category] = [];
            }
            grouped[category].push(ex);
        });
        return grouped;
    }, [selectedDateExercises]);

    return (
        <div className="min-h-screen bg-gray-950 text-gray-100 p-6 font-sans">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <header className="flex flex-col md:flex-row justify-between items-center mb-8">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={onBack}
                            className="bg-gray-800 hover:bg-gray-700 text-white p-2 rounded-lg transition-all"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        <div>
                            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                                Calendario de Ejercicios
                            </h1>
                            <p className="text-gray-400 mt-2">Visualiza tu progreso día a día</p>
                        </div>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Calendar */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl"
                    >
                        {/* Month Navigation */}
                        <div className="flex justify-between items-center mb-6">
                            <button
                                onClick={handlePreviousMonth}
                                className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
                            >
                                <ChevronLeft className="w-6 h-6" />
                            </button>
                            <h2 className="text-2xl font-bold capitalize">
                                {format(currentMonth, 'MMMM yyyy', { locale: es })}
                            </h2>
                            <button
                                onClick={handleNextMonth}
                                className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
                            >
                                <ChevronRight className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Day Names */}
                        <div className="grid grid-cols-7 gap-2 mb-4">
                            {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
                                <div key={day} className="text-center text-sm font-medium text-gray-400 py-2">
                                    {day}
                                </div>
                            ))}
                        </div>

                        {/* Calendar Grid */}
                        <div className="grid grid-cols-7 gap-2">
                            {/* Padding days */}
                            {paddingDays.map((_, index) => (
                                <div key={`padding-${index}`} className="aspect-square" />
                            ))}

                            {/* Actual days */}
                            {daysInMonth.map(date => {
                                const dateStr = format(date, 'yyyy-MM-dd');
                                const hasExercises = exercisesByDate.has(dateStr);
                                const exerciseCount = hasExercises ? exercisesByDate.get(dateStr)!.exercises.length : 0;
                                const isSelected = selectedDate && isSameDay(date, selectedDate);
                                const isTodayDate = isToday(date);

                                return (
                                    <motion.button
                                        key={dateStr}
                                        onClick={() => handleDateClick(date)}
                                        whileHover={hasExercises ? { scale: 1.05 } : {}}
                                        whileTap={hasExercises ? { scale: 0.95 } : {}}
                                        className={`
                                            aspect-square rounded-lg p-2 relative transition-all
                                            ${isTodayDate ? 'ring-2 ring-blue-500' : ''}
                                            ${isSelected ? 'bg-blue-600 text-white' : ''}
                                            ${!isSelected && hasExercises ? 'bg-gray-800 hover:bg-gray-700 cursor-pointer' : ''}
                                            ${!isSelected && !hasExercises ? 'bg-gray-900/50 text-gray-600' : ''}
                                        `}
                                        disabled={!hasExercises}
                                    >
                                        <span className="text-sm font-medium">
                                            {format(date, 'd')}
                                        </span>
                                        {hasExercises && (
                                            <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 flex gap-0.5">
                                                {exerciseCount > 0 && (
                                                    <div className={`
                                                        w-1.5 h-1.5 rounded-full
                                                        ${isSelected ? 'bg-white' : 'bg-blue-400'}
                                                    `} />
                                                )}
                                            </div>
                                        )}
                                    </motion.button>
                                );
                            })}
                        </div>

                        {/* Legend */}
                        <div className="mt-6 pt-6 border-t border-gray-800 flex flex-wrap gap-4 text-sm text-gray-400">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-blue-400" />
                                <span>Día con ejercicios</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full border-2 border-blue-500" />
                                <span>Hoy</span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Exercise Details Panel */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl"
                    >
                        <h2 className="text-xl font-semibold mb-4 flex items-center">
                            <CalendarIcon className="w-5 h-5 mr-2 text-purple-400" />
                            Detalles del Día
                        </h2>

                        <AnimatePresence mode="wait">
                            {selectedDate && selectedDateExercises ? (
                                <motion.div
                                    key={selectedDate.toISOString()}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="space-y-4"
                                >
                                    <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-lg p-4">
                                        <p className="text-sm text-gray-400">Fecha seleccionada</p>
                                        <p className="text-lg font-bold text-white capitalize">
                                            {format(selectedDate, "EEEE, d 'de' MMMM", { locale: es })}
                                        </p>
                                        <p className="text-sm text-gray-300 mt-2">
                                            {selectedDateExercises.exercises.length} ejercicio{selectedDateExercises.exercises.length !== 1 ? 's' : ''} realizado{selectedDateExercises.exercises.length !== 1 ? 's' : ''}
                                        </p>
                                    </div>

                                    <div className="space-y-3">
                                        {Object.entries(exercisesByCategory).map(([category, exercises]) => (
                                            <div key={category} className="space-y-2">
                                                <div className="flex items-center gap-2">
                                                    <div
                                                        className="w-3 h-3 rounded-full"
                                                        style={{ backgroundColor: COLOR_PALETTE[category as keyof typeof COLOR_PALETTE] || '#9ca3af' }}
                                                    />
                                                    <h3 className="font-semibold text-sm text-gray-300">{category}</h3>
                                                    <span className="text-xs text-gray-500">({exercises.length})</span>
                                                </div>
                                                <div className="ml-5 space-y-1">
                                                    {exercises.map((ex, idx) => (
                                                        <div
                                                            key={idx}
                                                            className="text-sm text-gray-400 bg-gray-800/50 rounded px-3 py-1.5"
                                                        >
                                                            {ex.name}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="empty"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="text-center py-12 text-gray-500"
                                >
                                    <CalendarIcon className="w-16 h-16 mx-auto mb-4 opacity-20" />
                                    <p>Selecciona un día con ejercicios para ver los detalles</p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default CalendarView;
