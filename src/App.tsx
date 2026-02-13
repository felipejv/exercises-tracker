import { useState } from 'react'
import Dashboard from './components/Dashboard'
import CalendarView from './components/CalendarView'

type View = 'dashboard' | 'calendar';

interface Exercise {
  name: string;
  category: string;
}

interface DailyRecord {
  date: string;
  exercises: Exercise[];
}

function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [data, setData] = useState<DailyRecord[]>([]);

  return (
    <>
      {currentView === 'dashboard' ? (
        <Dashboard
          onNavigateToCalendar={() => setCurrentView('calendar')}
          onDataUpdate={setData}
        />
      ) : (
        <CalendarView
          data={data}
          onBack={() => setCurrentView('dashboard')}
        />
      )}
    </>
  )
}

export default App
