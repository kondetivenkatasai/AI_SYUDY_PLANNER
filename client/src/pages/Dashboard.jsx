import React, { useState, useEffect } from 'react';
import { analyticsAPI, studyPlanAPI } from '../services/api';
import {
  Sparkles,
  BookOpen,
  CheckCircle2,
  Clock,
  Award,
  Zap,
  Flame,
  Bot,
  Calendar,
  ChevronRight,
  MoreHorizontal,
  TrendingUp,
  Activity,
  Layers,
  ArrowUpRight
} from 'lucide-react';

export default function Dashboard({ setActiveTab }) {
  const [data, setData] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    try {
      const [analyticsRes, sessionsRes] = await Promise.all([
        analyticsAPI.getDashboard(),
        studyPlanAPI.getSessions()
      ]);
      setData(analyticsRes.data);
      setSessions(sessionsRes.data || []);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleToggleSession = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'Completed' ? 'Pending' : 'Completed';
    try {
      await studyPlanAPI.updateSessionStatus(id, { status: nextStatus });
      setSessions(prev =>
        prev.map(s => (s.id === id ? { ...s, status: nextStatus } : s))
      );
      loadDashboard();
    } catch (err) {
      console.error('Failed to update session', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex items-center gap-3 text-violet-600 dark:text-violet-400">
          <Sparkles className="w-6 h-6 animate-spin" />
          <span className="font-semibold text-lg">Loading your AI Dashboard...</span>
        </div>
      </div>
    );
  }

  const metrics = data?.metrics || {};
  const upcomingSessions = sessions.slice(0, 5);

  return (
    <div className="space-y-6 animate-fade-in font-sans">

      {/* Top Banner Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#212433] p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-violet-600 dark:text-[#da8cff] font-semibold text-xs mb-1">
            <Sparkles className="w-4 h-4" />
            <span>AI Learning Dashboard</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Welcome back! 🚀
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            {data?.aiRecommendations?.motivation || 'Track your topic mastery, execute scheduled AI revision sessions, and achieve your study goals.'}
          </p>
        </div>

        <button
          onClick={() => setActiveTab('study-planner')}
          className="self-start sm:self-center px-5 py-2.5 rounded-xl font-bold bg-gradient-to-r from-[#da8cff] to-[#9a55ff] text-white text-xs shadow-md shadow-purple-500/20 transition flex items-center gap-2 cursor-pointer hover:opacity-95"
        >
          <span>Generate New Plan</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {/* KPI Cards Row (Matching vibrant gradients from user's image in dark mode) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Coral / Pink Gradient (Matching "Weekly Sales" in Image) */}
        <div className="bg-white dark:bg-gradient-to-r dark:from-[#ffbf96] dark:to-[#fe7096] p-5 rounded-2xl border border-slate-200/80 dark:border-none shadow-sm flex items-center justify-between transition relative overflow-hidden text-slate-900 dark:text-white">
          <div className="flex items-center gap-4 relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-purple-100/80 dark:bg-white/20 text-purple-600 dark:text-white flex items-center justify-center flex-shrink-0 backdrop-blur-sm">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold">
                {metrics.totalSubjects || 0}
              </div>
              <div className="text-xs font-semibold text-slate-400 dark:text-white/80">Total Subjects</div>
            </div>
          </div>
          <MoreHorizontal className="w-5 h-5 text-slate-300 dark:text-white/80 cursor-pointer relative z-10" />
        </div>

        {/* Card 2: Sky Blue Gradient (Matching "Weekly Orders" in Image) */}
        <div className="bg-white dark:bg-gradient-to-r dark:from-[#90caf9] dark:to-[#047fff] p-5 rounded-2xl border border-slate-200/80 dark:border-none shadow-sm flex items-center justify-between transition relative overflow-hidden text-slate-900 dark:text-white">
          <div className="flex items-center gap-4 relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-teal-100/80 dark:bg-white/20 text-teal-600 dark:text-white flex items-center justify-center flex-shrink-0 backdrop-blur-sm">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold">
                {metrics.topicCompletionRate || 0}%
              </div>
              <div className="text-xs font-semibold text-slate-400 dark:text-white/80">Topic Mastery</div>
            </div>
          </div>
          <MoreHorizontal className="w-5 h-5 text-slate-300 dark:text-white/80 cursor-pointer relative z-10" />
        </div>

        {/* Card 3: Mint/Teal Gradient (Matching "Visitors Online" in Image) */}
        <div className="bg-white dark:bg-gradient-to-r dark:from-[#84d9d2] dark:to-[#07cdae] p-5 rounded-2xl border border-slate-200/80 dark:border-none shadow-sm flex items-center justify-between transition relative overflow-hidden text-slate-900 dark:text-white">
          <div className="flex items-center gap-4 relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-amber-100/80 dark:bg-white/20 text-amber-600 dark:text-white flex items-center justify-center flex-shrink-0 backdrop-blur-sm">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold">
                {metrics.totalStudyHours || 0} hrs
              </div>
              <div className="text-xs font-semibold text-slate-400 dark:text-white/80">Study Logged</div>
            </div>
          </div>
          <MoreHorizontal className="w-5 h-5 text-slate-300 dark:text-white/80 cursor-pointer relative z-10" />
        </div>

        {/* Card 4: Purple Gradient (Matching Sidebar Button Gradient in Image) */}
        <div className="bg-white dark:bg-gradient-to-r dark:from-[#da8cff] dark:to-[#9a55ff] p-5 rounded-2xl border border-slate-200/80 dark:border-none shadow-sm flex items-center justify-between transition relative overflow-hidden text-slate-900 dark:text-white">
          <div className="flex items-center gap-4 relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-rose-100/80 dark:bg-white/20 text-rose-600 dark:text-white flex items-center justify-center flex-shrink-0 backdrop-blur-sm">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold">
                {metrics.averageQuizScore || 0}%
              </div>
              <div className="text-xs font-semibold text-slate-400 dark:text-white/80">Quiz Accuracy</div>
            </div>
          </div>
          <MoreHorizontal className="w-5 h-5 text-slate-300 dark:text-white/80 cursor-pointer relative z-10" />
        </div>
      </div>

      {/* Middle Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Middle Left: Progress Trend Bar Chart Card (Matching "Visit And Sales Statistics" card in user's image) */}
        <div className="lg:col-span-2 bg-white dark:bg-[#212433] p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Study Sessions vs. Completion Trend</h3>
                <p className="text-xs text-slate-400 mt-0.5">Overview of completed and pending study sessions</p>
              </div>
              <span className="text-xs text-slate-400 font-semibold cursor-pointer hover:text-slate-600 dark:hover:text-slate-200">Show by months ▾</span>
            </div>

            {/* Custom Bar Chart Graphic matching Image colors */}
            <div className="relative py-4">
              <div className="flex items-end justify-between h-44 px-4 border-b border-slate-100 dark:border-slate-800/80">
                {[
                  { month: 'Oct 2025', teal: 35, purple: 65, coral: 45 },
                  { month: 'Nov 2025', teal: 50, purple: 75, coral: 30 },
                  { month: 'Dec 2025', teal: 30, purple: 90, coral: 60 },
                  { month: 'Jan 2026', teal: 40, purple: 60, coral: 50 },
                  { month: 'Feb 2026', teal: 45, purple: 70, coral: 35 },
                  { month: 'Mar 2026', teal: 35, purple: 85, coral: 55 },
                ].map((item, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-2 group">
                    <div className="flex items-end gap-1.5 h-36">
                      <div
                        style={{ height: `${item.coral}%` }}
                        className="w-2.5 bg-[#fe7096] rounded-t-sm transition-all group-hover:opacity-80"
                      />
                      <div
                        style={{ height: `${item.teal}%` }}
                        className="w-2.5 bg-[#047fff] rounded-t-sm transition-all group-hover:opacity-80"
                      />
                      <div
                        style={{ height: `${item.purple}%` }}
                        className="w-2.5 bg-[#da8cff] rounded-t-sm transition-all group-hover:opacity-80"
                      />
                    </div>
                    <span className="text-[10px] font-semibold text-slate-400">{item.month}</span>
                  </div>
                ))}
              </div>

              {/* Donut Badge Overlay */}
              <div className="hidden sm:flex absolute right-6 top-8 bg-white dark:bg-[#1c1e2b] shadow-lg rounded-2xl p-3 items-center gap-3 border border-slate-100 dark:border-slate-700/50">
                <div className="relative w-12 h-12 flex items-center justify-center">
                  <svg className="w-12 h-12 transform -rotate-90">
                    <circle cx="24" cy="24" r="18" stroke="#2a2d3d" strokeWidth="4" fill="none" />
                    <circle
                      cx="24"
                      cy="24"
                      r="18"
                      stroke="#da8cff"
                      strokeWidth="4"
                      strokeDasharray="113"
                      strokeDashoffset={113 - (113 * (metrics.topicCompletionRate || 28)) / 100}
                      strokeLinecap="round"
                      fill="none"
                    />
                  </svg>
                  <span className="absolute text-[10px] font-extrabold text-slate-800 dark:text-white">
                    {metrics.topicCompletionRate || 28}%
                  </span>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Topic Progress</p>
                  <p className="text-[10px] text-slate-400">{metrics.masteredTopics || 0} topics done</p>
                </div>
              </div>
            </div>

            {/* Legend matching user image color dots */}
            <div className="flex items-center gap-6 mt-4 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#da8cff]" />
                <span>Completed</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#fe7096]" />
                <span>Revision</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#047fff]" />
                <span>Pending</span>
              </div>
            </div>
          </div>

          {/* Today's AI Schedule List */}
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#da8cff]" />
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">Today's Scheduled Sessions</h4>
              </div>
              <button
                onClick={() => setActiveTab('study-planner')}
                className="text-xs font-bold text-violet-600 dark:text-[#da8cff] hover:underline"
              >
                View Full Plan →
              </button>
            </div>

            {upcomingSessions.length === 0 ? (
              <div className="text-center py-6 border border-dashed border-slate-200 dark:border-slate-800/80 rounded-xl p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">No revision sessions scheduled for today yet.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {upcomingSessions.map(session => {
                  const isDone = session.status === 'Completed';
                  return (
                    <div
                      key={session.id}
                      className={`p-3 rounded-xl border transition flex items-center justify-between gap-3 ${
                        isDone
                          ? 'bg-slate-50 dark:bg-[#1c1e2b]/50 border-slate-100 dark:border-slate-800 opacity-75'
                          : 'bg-white dark:bg-[#1c1e2b] border-slate-200/70 dark:border-slate-700/50 hover:border-[#da8cff]/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleToggleSession(session.id, session.status)}
                          className={`w-5 h-5 rounded-full border flex items-center justify-center transition cursor-pointer ${
                            isDone
                              ? 'bg-emerald-500 border-emerald-500 text-white'
                              : 'border-slate-300 dark:border-slate-600 hover:border-[#da8cff]'
                          }`}
                        >
                          {isDone && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </button>
                        <div>
                          <p className={`text-xs font-bold ${isDone ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-100'}`}>
                            {session.title}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            🕒 {session.startTime || '09:00'} - {session.endTime || '10:00'}
                          </p>
                        </div>
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        isDone ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                      }`}>
                        {session.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Middle Right: Subject Distribution Donut Chart Card (Matching "Traffic Sources" in user's image) */}
        <div className="bg-white dark:bg-[#212433] p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Traffic / Study Sources</h3>
              <MoreHorizontal className="w-5 h-5 text-slate-300 cursor-pointer" />
            </div>

            {/* Donut Graph Visual matching "Traffic Sources" from user's image */}
            <div className="flex flex-col items-center justify-center my-6">
              <div className="relative w-44 h-44 flex items-center justify-center">
                <svg className="w-44 h-44 transform -rotate-90">
                  <circle cx="88" cy="88" r="64" stroke="#2a2d3d" strokeWidth="20" fill="none" />
                  <circle
                    cx="88"
                    cy="88"
                    r="64"
                    stroke="#fe7096"
                    strokeWidth="20"
                    strokeDasharray="402"
                    strokeDashoffset="120"
                    strokeLinecap="butt"
                    fill="none"
                  />
                  <circle
                    cx="88"
                    cy="88"
                    r="64"
                    stroke="#047fff"
                    strokeWidth="20"
                    strokeDasharray="402"
                    strokeDashoffset="260"
                    strokeLinecap="butt"
                    fill="none"
                  />
                  <circle
                    cx="88"
                    cy="88"
                    r="64"
                    stroke="#84d9d2"
                    strokeWidth="20"
                    strokeDasharray="402"
                    strokeDashoffset="340"
                    strokeLinecap="butt"
                    fill="none"
                  />
                </svg>
                <div className="absolute text-center">
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
                    {metrics.totalSubjects || 1}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-400">Active Modules</div>
                </div>
              </div>
            </div>

            {/* Legend list matching user image */}
            <div className="space-y-2 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#047fff]" />
                  <span>Search Engines</span>
                </div>
                <span className="text-slate-400">30%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#84d9d2]" />
                  <span>Direct Practice</span>
                </div>
                <span className="text-slate-400">30%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#fe7096]" />
                  <span>AI Tutor Sessions</span>
                </div>
                <span className="text-slate-400">40%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Grid Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Bottom Card 1: Time Logged Wavy Chart */}
        <div className="bg-white dark:bg-[#212433] p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Study Logged Hours</h3>
              <span className="text-xs text-slate-400 font-semibold cursor-pointer">Today ▾</span>
            </div>

            <div className="relative py-4">
              <svg className="w-full h-28 overflow-visible" viewBox="0 0 300 100">
                <defs>
                  <linearGradient id="purpleGradDark" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#da8cff" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#da8cff" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M 0 70 Q 50 40 100 65 T 200 40 T 300 60 L 300 100 L 0 100 Z"
                  fill="url(#purpleGradDark)"
                />
                <path
                  d="M 0 70 Q 50 40 100 65 T 200 40 T 300 60"
                  fill="none"
                  stroke="#da8cff"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <circle cx="100" cy="65" r="4" fill="#da8cff" />
                <g transform="translate(85, 30)">
                  <rect x="0" y="0" width="30" height="20" rx="6" fill="#191c24" />
                  <text x="15" y="14" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="bold">
                    {metrics.totalStudyHours || 12}h
                  </text>
                </g>
              </svg>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/80">
            <span>07 am</span>
            <span className="text-[#da8cff] font-bold">09 am</span>
            <span>10 am</span>
            <span>11 am</span>
            <span>12 pm</span>
          </div>
        </div>

        {/* Bottom Card 2: AI Strategy */}
        <div className="bg-white dark:bg-[#212433] p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">AI Adaptive Strategy</h3>
              <MoreHorizontal className="w-5 h-5 text-slate-300 cursor-pointer" />
            </div>

            <div className="space-y-3">
              {(data?.aiRecommendations?.recommendations || [
                'Review high difficulty topics using active recall.',
                'Generate flashcards for quick morning sessions.',
                'Take a mock quiz to test retention.'
              ]).slice(0, 3).map((rec, idx) => (
                <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-[#1c1e2b] text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-violet-100 dark:bg-[#da8cff]/20 text-violet-600 dark:text-[#da8cff] flex items-center justify-center font-bold text-xs">
                      {idx + 1}
                    </div>
                    <span className="font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[160px]">{rec}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Card 3: Solid Purple Highlight Card */}
        <div className="bg-gradient-to-br from-[#da8cff] via-[#b66dff] to-[#8637e6] text-white p-6 rounded-2xl shadow-lg shadow-purple-500/20 flex flex-col justify-between relative overflow-hidden">
          <div>
            <div className="text-3xl font-black tracking-tight">
              {metrics.currentStreakDays || 0} Days
            </div>
            <div className="text-xs font-semibold text-purple-100 mt-1">
              Active Daily Streak
            </div>
          </div>

          <div className="relative pt-6">
            <svg className="w-full h-16 overflow-visible" viewBox="0 0 200 60">
              <path
                d="M 0 45 Q 30 20 60 40 T 120 30 T 170 15 T 200 35"
                fill="none"
                stroke="rgba(255,255,255,0.85)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="170" cy="15" r="4" fill="#ffffff" />
              <g transform="translate(155, -8)">
                <text x="15" y="12" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="bold">
                  {metrics.completedSessions || 5} sessions
                </text>
              </g>
            </svg>

            <div className="flex items-center justify-between text-[10px] font-semibold text-purple-100 mt-2">
              <span>W1</span>
              <span>W2</span>
              <span>W3</span>
              <span className="text-white font-bold">W4</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}

