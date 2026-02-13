// Recommendations for seniors (70+ years old) by muscle group/category
export const SENIOR_RECOMMENDATIONS: Record<string, {
    title: string;
    exercises: string[];
    benefits: string;
    icon: string;
}> = {
    'Cardio': {
        title: 'Ejercicios Cardiovasculares',
        exercises: [
            'Caminar 15-20 minutos diarios',
            'Marcha en el lugar',
            'Ejercicios de brazos sentado',
            'Bicicleta estática suave'
        ],
        benefits: 'Mejora la salud del corazón y la circulación',
        icon: '❤️'
    },
    'Piernas': {
        title: 'Fortalecimiento de Piernas',
        exercises: [
            'Levantarse de la silla (sin usar manos)',
            'Extensión de rodilla sentado',
            'Elevación de talones (de pie con apoyo)',
            'Marcha lateral con apoyo'
        ],
        benefits: 'Previene caídas y mantiene la movilidad',
        icon: '🦵'
    },
    'Brazos': {
        title: 'Fortalecimiento de Brazos',
        exercises: [
            'Levantar botellas de agua (0.5-1L)',
            'Flexiones de bíceps con banda elástica',
            'Elevaciones laterales con pesos ligeros',
            'Ejercicios con toalla (estrujar y estirar)'
        ],
        benefits: 'Facilita actividades diarias como cargar objetos',
        icon: '💪'
    },
    'Flexibilidad': {
        title: 'Ejercicios de Flexibilidad',
        exercises: [
            'Estiramiento de brazos por encima de la cabeza',
            'Rotación suave de cuello',
            'Estiramiento de pantorrillas',
            'Flexión suave de tronco sentado'
        ],
        benefits: 'Reduce rigidez y mejora el rango de movimiento',
        icon: '🧘'
    },
    'Equilibrio': {
        title: 'Ejercicios de Equilibrio',
        exercises: [
            'Caminar en línea recta (talón-punta)',
            'Pararse en un pie (con apoyo)',
            'Caminar haciendo figura de 8',
            'Transferencia de peso de lado a lado'
        ],
        benefits: 'Previene caídas y mejora la estabilidad',
        icon: '⚖️'
    },
    'Manos/Agarre': {
        title: 'Fortalecimiento de Manos',
        exercises: [
            'Estrujar una pelota de goma',
            'Abrir y cerrar las manos completamente',
            'Tocar cada dedo con el pulgar',
            'Estrujar una toalla húmeda'
        ],
        benefits: 'Mantiene la destreza para actividades cotidianas',
        icon: '✋'
    }
};

// General recommendations for seniors
export const GENERAL_SENIOR_TIPS = [
    {
        title: 'Frecuencia Recomendada',
        description: 'Realiza ejercicio 3-5 días por semana, con días de descanso entre sesiones intensas.',
        icon: '📅'
    },
    {
        title: 'Calentamiento',
        description: 'Siempre comienza con 5-10 minutos de movimientos suaves para preparar el cuerpo.',
        icon: '🔥'
    },
    {
        title: 'Hidratación',
        description: 'Bebe agua antes, durante y después del ejercicio, incluso si no sientes sed.',
        icon: '💧'
    },
    {
        title: 'Escucha tu Cuerpo',
        description: 'Detente si sientes dolor agudo, mareos o dificultad para respirar. La molestia leve es normal.',
        icon: '👂'
    },
    {
        title: 'Progresión Gradual',
        description: 'Aumenta la intensidad y duración lentamente. La constancia es más importante que la intensidad.',
        icon: '📈'
    },
    {
        title: 'Seguridad',
        description: 'Usa calzado apropiado y ten siempre un punto de apoyo cerca para ejercicios de equilibrio.',
        icon: '🛡️'
    }
];
