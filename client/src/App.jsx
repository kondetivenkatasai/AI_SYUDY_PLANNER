import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SubjectsPage from './pages/SubjectsPage';
import StudyPlanGenerator from './pages/StudyPlanGenerator';
import AITutorPage from './pages/AITutorPage';
import CalendarPage from './pages/CalendarPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';
import { Sparkles } from 'lucide-react';

export default function App() {
  const { user, loading, continueAsGuest } = useAuth();
  const [authView, setAuthView] = useState('login'); // 'login' or 'register'
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-indigo-400">
        <div className="flex items-center gap-3">
          <Sparkles className="w-8 h-8 animate-spin" />
          <span className="font-extrabold text-xl tracking-tight text-white">Initializing StudyMind AI...</span>
        </div>
      </div>
    );
  }

  // If user is null, display Login/Register with instant Guest Access / Bypass option
  if (!user) {
    return authView === 'login' ? (
      <Login 
        onSwitchToRegister={() => setAuthView('register')} 
        onContinueAsGuest={continueAsGuest}
      />
    ) : (
      <Register 
        onSwitchToLogin={() => setAuthView('login')} 
        onContinueAsGuest={continueAsGuest}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f5f9] dark:bg-[#181924] text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-300">
      <Navbar toggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)} />

      <div className="flex-1 flex max-w-[1600px] w-full mx-auto">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          mobileOpen={mobileSidebarOpen}
          setMobileOpen={setMobileSidebarOpen}
        />

        <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto max-w-full">
          {activeTab === 'dashboard' && <Dashboard setActiveTab={setActiveTab} />}
          {activeTab === 'subjects' && <SubjectsPage setActiveTab={setActiveTab} />}
          {activeTab === 'study-planner' && <StudyPlanGenerator setActiveTab={setActiveTab} />}
          {activeTab === 'ai-tutor' && <AITutorPage />}
          {activeTab === 'calendar' && <CalendarPage />}
          {activeTab === 'analytics' && <AnalyticsPage />}
          {activeTab === 'settings' && <SettingsPage />}
        </main>
      </div>
    </div>
  );
}
