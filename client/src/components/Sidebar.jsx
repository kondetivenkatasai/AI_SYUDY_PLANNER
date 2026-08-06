import React from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Sparkles,
  Bot,
  Calendar,
  BarChart3,
  Settings,
  X,
  Plus,
  Smartphone
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, mobileOpen, setMobileOpen }) {
  const menuItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'subjects', label: 'Subjects & Topics', icon: BookOpen },
    { id: 'study-planner', label: 'AI Plan Generator', icon: Sparkles, badge: 'AI' },
    { id: 'ai-tutor', label: 'AI Tutor Suite', icon: Bot, badge: 'Gemini' },
    { id: 'calendar', label: 'Calendar & Exams', icon: Calendar },
    { id: 'analytics', label: 'Progress & Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleSelect = (id) => {
    setActiveTab(id);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm md:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:sticky top-0 md:top-[65px] left-0 z-50 md:z-20 w-64 h-full md:h-[calc(100vh-65px)] bg-white dark:bg-[#1c1e2b] border-r border-slate-200/80 dark:border-slate-800/80 flex flex-col justify-between transition-all duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-4 space-y-5">
          {/* Mobile Close Button */}
          <div className="flex items-center justify-between md:hidden pb-3 border-b border-slate-200 dark:border-slate-800">
            <span className="font-bold text-slate-800 dark:text-slate-200">Navigation</span>
            <button
              onClick={() => setMobileOpen(false)}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Primary Action Button (Matching "+ Add a project" gradient button in Image) */}
          <button
            onClick={() => handleSelect('study-planner')}
            className="w-full bg-gradient-to-r from-[#da8cff] to-[#9a55ff] hover:opacity-95 text-white font-bold py-3 px-4 rounded-xl shadow-md shadow-purple-500/20 flex items-center justify-between transition active:scale-[0.98] text-sm cursor-pointer"
          >
            <span>+ Create AI Plan</span>
            <Plus className="w-5 h-5" />
          </button>

          {/* Navigation Menu */}
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-semibold text-xs transition-all duration-200 cursor-pointer relative ${
                    isActive
                      ? 'bg-violet-50 text-violet-700 dark:bg-[#b66dff]/15 dark:text-[#da8cff]'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#252836]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-violet-600 dark:text-[#da8cff]' : 'text-slate-400 dark:text-slate-500'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[9px] uppercase font-extrabold px-1.5 py-0.5 rounded-md ${
                        isActive
                          ? 'bg-violet-200/80 text-violet-800 dark:bg-[#9a55ff]/30 dark:text-[#da8cff]'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Mobile App Promo Widget */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800/80">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-50 via-indigo-50 to-pink-50 dark:from-[#212433] dark:to-[#191c24] border border-purple-100/80 dark:border-slate-700/40 text-center flex flex-col items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-white dark:bg-[#2a2d3d] shadow-sm flex items-center justify-center text-violet-600 dark:text-[#da8cff]">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100">Get Mobile App</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Study on the go anytime</p>
            </div>
            
            {/* App Badges */}
            <div className="flex items-center justify-center gap-2 pt-1">
              <span className="px-2.5 py-1 bg-white dark:bg-[#2a2d3d] rounded-lg text-[10px] font-bold text-slate-700 dark:text-slate-200 shadow-xs border border-slate-100 dark:border-slate-600/50">
                Google Play
              </span>
              <span className="px-2.5 py-1 bg-white dark:bg-[#2a2d3d] rounded-lg text-[10px] font-bold text-slate-700 dark:text-slate-200 shadow-xs border border-slate-100 dark:border-slate-600/50">
                App Store
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

