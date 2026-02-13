import React, { useEffect, useState } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts';
import { motion } from 'framer-motion';
import { Activity, Calendar, Trophy, Zap, AlertCircle, Plus } from 'lucide-react';
import { EXERCISE_CATEGORIES, COLOR_PALETTE } from '../utils/mappings';
import { SENIOR_RECOMMENDATIONS, GENERAL_SENIOR_TIPS } from '../utils/seniorRecommendations';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

interface Exercise {
    name: string;
    category: string;
}

interface DailyRecord {
    date: string;
    exercises: Exercise[];
}

import EntryForm from './EntryForm';

interface DashboardProps {
    onNavigateToCalendar: () => void;
    onDataUpdate: (data: DailyRecord[]) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigateToCalendar, onDataUpdate }) => {
    const [data, setData] = useState<DailyRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [showEntryForm, setShowEntryForm] = useState(false);

    const fetchData = () => {
        fetch('/api/data')
            .then((res) => res.json())
            .then((jsonData) => {
                // Sort by date ascending
                const sorted = jsonData.sort((a: DailyRecord, b: DailyRecord) =>
                    new Date(a.date).getTime() - new Date(b.date).getTime()
                );
                setData(sorted);
                onDataUpdate(sorted);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Failed to load data", err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchData();
    }, []);

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
            <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-blue-500"></div>
        </div>;
    }

    // --- Statistics ---
    const totalDays = data.length;
    const totalExercises = data.reduce((acc, curr) => acc + curr.exercises.length, 0);

    // Calculate Streak
    let currentStreak = 0;
    if (data.length > 0) {
        const today = new Date();
        // Simple streak logic assuming data is sorted and contains only activity days
        // For a real app, we'd check consecutive dates
        let lastDate = new Date(data[data.length - 1].date);
        // Check if last activity was today or yesterday
        const diffTime = Math.abs(today.getTime() - lastDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays <= 2) {
            currentStreak = 1;
            for (let i = data.length - 2; i >= 0; i--) {
                const prevDate = new Date(data[i].date);
                const currDate = new Date(data[i + 1].date);
                const dayDiff = (currDate.getTime() - prevDate.getTime()) / (1000 * 3600 * 24);
                if (dayDiff <= 1.5) { // Allow slight gaps or exact daily
                    currentStreak++;
                } else {
                    break;
                }
            }
        }
    }

    // --- Chart Data Preparation ---
    const last7Days = data.slice(-7);
    const barChartData = last7Days.map(day => ({
        date: format(parseISO(day.date), 'EEE d', { locale: es }),
        count: day.exercises.length
    }));

    const muscleGroupCounts: Record<string, number> = {};
    data.forEach(day => {
        day.exercises.forEach(ex => {
            const cat = EXERCISE_CATEGORIES[ex.name] || 'Otros';
            muscleGroupCounts[cat] = (muscleGroupCounts[cat] || 0) + 1;
        });
    });

    const pieChartData = Object.entries(muscleGroupCounts).map(([name, value]) => ({
        name,
        value
    }));

    // --- Recommendations ---
    const categories = Object.keys(COLOR_PALETTE);
    const weakSpots = categories.filter(cat => !muscleGroupCounts[cat] || muscleGroupCounts[cat] < totalExercises * 0.1); // Less than 10%

    return (
        <div className="min-h-screen bg-gray-950 text-gray-100 p-6 font-sans selection:bg-blue-500 selection:text-white">
            <div className="max-w-7xl mx-auto space-y-8">

                {/* Header */}
                <header className="flex flex-col md:flex-row justify-between items-center mb-8">
                    <div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                            Progreso Físico
                        </h1>
                        <p className="text-gray-400 mt-2">Tu camino hacia una vida más saludable</p>
                    </div>
                    <div className="flex space-x-4 mt-4 md:mt-0 items-center">
                        <div className="text-right hidden md:block mr-4">
                            <p className="text-sm text-gray-400">Última actualización</p>
                            <p className="font-medium text-white">{data.length > 0 ? data[data.length - 1].date : '-'}</p>
                        </div>
                        <button
                            onClick={onNavigateToCalendar}
                            className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg flex items-center shadow-lg shadow-purple-500/20 transition-all font-medium"
                        >
                            <Calendar className="w-5 h-5 mr-2" />
                            Calendario
                        </button>
                        <button
                            onClick={() => setShowEntryForm(true)}
                            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center shadow-lg shadow-blue-500/20 transition-all font-medium"
                        >
                            <Plus className="w-5 h-5 mr-2" />
                            Registrar Día
                        </button>
                    </div>
                </header>

                {/* Entry Form Modal */}
                {showEntryForm && (
                    <EntryForm
                        onClose={() => setShowEntryForm(false)}
                        onSuccess={fetchData}
                    />
                )}

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatCard
                        icon={<Trophy className="w-8 h-8 text-yellow-400" />}
                        title="Días Activos"
                        value={totalDays}
                        subtitle="Total sesiones registradas"
                        color="border-yellow-500/20"
                    />
                    <StatCard
                        icon={<Zap className="w-8 h-8 text-orange-400" />}
                        title="Racha Actual"
                        value={`${currentStreak} Días`}
                        subtitle="¡Sigue así!"
                        color="border-orange-500/20"
                    />
                    <StatCard
                        icon={<Activity className="w-8 h-8 text-green-400" />}
                        title="Ejercicios Totales"
                        value={totalExercises}
                        subtitle="Movimientos realizados"
                        color="border-green-500/20"
                    />
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                    {/* Daily Activity Chart */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl"
                    >
                        <h2 className="text-xl font-semibold mb-6 flex items-center">
                            <Calendar className="w-5 h-5 mr-2 text-blue-400" />
                            Actividad Reciente
                        </h2>
                        <div className="h-80 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={barChartData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                                    <XAxis dataKey="date" stroke="#9ca3af" tickLine={false} axisLine={false} />
                                    <YAxis stroke="#9ca3af" tickLine={false} axisLine={false} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }}
                                        cursor={{ fill: '#374151', opacity: 0.4 }}
                                    />
                                    <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40}>
                                        {
                                            barChartData.map((_, index) => (
                                                <Cell key={`cell-${index}`} fill={index === barChartData.length - 1 ? '#60a5fa' : '#3b82f6'} />
                                            ))
                                        }
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </motion.div>

                    {/* Muscle Ratio Chart */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl"
                    >
                        <h2 className="text-xl font-semibold mb-6 flex items-center">
                            <Activity className="w-5 h-5 mr-2 text-purple-400" />
                            Distribución por Grupo Muscular
                        </h2>
                        <div className="h-80 w-full flex items-center justify-center">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={pieChartData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {pieChartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLOR_PALETTE[entry.name as keyof typeof COLOR_PALETTE] || '#9ca3af'} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }}
                                    />
                                    <Legend
                                        verticalAlign="bottom"
                                        height={36}
                                        formatter={(value) => <span style={{ color: '#9ca3af' }}>{value}</span>}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </motion.div>
                </div>

                {/* Recommendations */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-gradient-to-br from-indigo-900/50 to-purple-900/50 border border-indigo-500/30 rounded-2xl p-8 backdrop-blur-sm"
                >
                    <h2 className="text-2xl font-bold mb-4 flex items-center text-white">
                        <AlertCircle className="w-6 h-6 mr-3 text-yellow-400" />
                        Recomendaciones Personalizadas para Adultos Mayores
                    </h2>
                    <p className="text-gray-300 mb-6 text-lg">
                        Basado en tu historial, aquí hay ejercicios específicos recomendados para mejorar tu salud física:
                    </p>

                    {/* Exercise Recommendations by Category */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                        {weakSpots.length > 0 ? (
                            weakSpots.map(cat => {
                                const recommendation = SENIOR_RECOMMENDATIONS[cat];
                                if (!recommendation) return null;

                                return (
                                    <div key={cat} className="bg-white/5 rounded-xl p-5 border border-white/10 hover:bg-white/10 transition-colors">
                                        <div className="flex items-center gap-2 mb-3">
                                            <span className="text-2xl">{recommendation.icon}</span>
                                            <h3 className="font-bold text-indigo-300">{recommendation.title}</h3>
                                        </div>
                                        <p className="text-xs text-gray-400 mb-3 italic">{recommendation.benefits}</p>
                                        <ul className="space-y-2">
                                            {recommendation.exercises.map((exercise, idx) => (
                                                <li key={idx} className="text-sm text-gray-300 flex items-start">
                                                    <span className="text-green-400 mr-2">✓</span>
                                                    <span>{exercise}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="col-span-3 bg-white/5 rounded-xl p-6 border border-green-500/30">
                                <p className="text-center text-green-400 font-medium mb-4">
                                    ¡Excelente equilibrio! Estás trabajando todos los grupos musculares de manera uniforme.
                                </p>
                                <p className="text-center text-gray-300 text-sm">
                                    Continúa con tu rutina actual y considera aumentar gradualmente la intensidad o duración.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* General Tips for Seniors */}
                    <div className="border-t border-indigo-400/30 pt-6">
                        <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
                            <Trophy className="w-5 h-5 mr-2 text-yellow-400" />
                            Consejos Importantes para tu Seguridad
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {GENERAL_SENIOR_TIPS.map((tip, idx) => (
                                <div key={idx} className="bg-white/5 rounded-lg p-4 border border-white/5">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-xl">{tip.icon}</span>
                                        <h4 className="font-semibold text-indigo-200 text-sm">{tip.title}</h4>
                                    </div>
                                    <p className="text-xs text-gray-400">{tip.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>

            </div>
        </div>
    );
};

const StatCard = ({ icon, title, value, subtitle, color }: any) => (
    <motion.div
        whileHover={{ y: -5 }}
        className={`bg-gray-900 border ${color} border-l-4 rounded-xl p-6 shadow-lg`}
    >
        <div className="flex justify-between items-start">
            <div>
                <p className="text-gray-400 text-sm font-medium uppercase tracking-wider">{title}</p>
                <h3 className="text-3xl font-bold text-white mt-2">{value}</h3>
            </div>
            <div className="p-3 bg-white/5 rounded-lg">
                {icon}
            </div>
        </div>
        <p className="text-gray-500 text-sm mt-4">{subtitle}</p>
    </motion.div>
);

export default Dashboard;
