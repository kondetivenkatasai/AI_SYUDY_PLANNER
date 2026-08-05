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
  ChevronRight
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
        <div className="flex items-center gap-3 text-indigo-600 dark:text-indigo-400">
          <Sparkles className="w-6 h-6 animate-spin" />
          <span className="font-semibold text-lg">Loading your AI Dashboard...</span>
        </div>
      </div>
    );
  }

  const metrics = data?.metrics || {};
  const todayStr = new Date().toISOString().split('T')[0];
  const upcomingSessions = sessions.slice(0, 5);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 border border-indigo-500/20 shadow-2xl text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-indigo-300 font-semibold text-sm">
              <Sparkles className="w-4 h-4" />
              <span>AI Study Workspace</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
              Ready to crush your goals? 🚀
            </h1>
            <p className="text-slate-300 text-sm sm:text-base max-w-xl">
              {data?.aiRecommendations?.motivation || 'Stay consistent and execute your daily revision strategy step by step.'}
            </p>
          </div>

          <div className="flex items-center gap-3 bg-slate-900/60 border border-slate-700/60 p-3.5 rounded-2xl">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
              <Flame className="w-7 h-7 text-amber-400 animate-bounce" />
            </div>
            <div>
              <div className="text-2xl font-black text-white">{metrics.currentStreakDays || 0} Days</div>
              <div className="text-xs font-medium text-slate-300">Current Daily Streak</div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="glass-panel p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500/40 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Active Subjects</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{metrics.totalSubjects || 0}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">({metrics.totalTopics || 0} topics)</span>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500/40 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Topic Mastery</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{metrics.topicCompletionRate || 0}%</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">{metrics.masteredTopics}/{metrics.totalTopics} done</span>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500/40 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Study Logged</span>
            <div className="w-8 h-8 rounded-lg bg-sky-500/10 flex items-center justify-center text-sky-600 dark:text-sky-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{metrics.totalStudyHours || 0} hrs</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">{metrics.completedSessions} sessions</span>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500/40 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Quiz Accuracy</span>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{metrics.averageQuizScore || 0}%</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">{metrics.totalQuizAttempts} quizzes</span>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Today's Schedule & Quick Actions */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h2 className="font-bold text-lg text-slate-900 dark:text-white">Today's AI Schedule</h2>
              </div>
              <button
                onClick={() => setActiveTab('study-planner')}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                Generate New Plan <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {upcomingSessions.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-slate-300 dark:border-slate-800 rounded-2xl p-6">
                <Zap className="w-10 h-10 text-indigo-500 mx-auto mb-3 opacity-60" />
                <p className="font-semibold text-slate-800 dark:text-slate-200">No active study sessions scheduled for today</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                  Click below to let Gemini analyze your subjects and create a tailored revision plan!
                </p>
                <button
                  onClick={() => setActiveTab('study-planner')}
                  className="mt-4 px-5 py-2.5 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-500 text-white text-xs shadow-lg shadow-indigo-600/30 transition"
                >
                  Generate AI Study Plan
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingSessions.map(session => {
                  const isDone = session.status === 'Completed';
                  return (
                    <div
                      key={session.id}
                      className={`p-4 rounded-2xl border transition flex items-center justify-between gap-4 ${
                        isDone
                          ? 'bg-slate-100 dark:bg-slate-850/40 border-slate-200 dark:border-slate-800/80 opacity-70'
                          : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/60 hover:border-indigo-500/40'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <button
                          onClick={() => handleToggleSession(session.id, session.status)}
                          className={`w-6 h-6 rounded-full border flex items-center justify-center transition ${
                            isDone
                              ? 'bg-emerald-500 border-emerald-500 text-white'
                              : 'border-slate-400 dark:border-slate-600 hover:border-indigo-500'
                          }`}
                        >
                          {isDone && <CheckCircle2 className="w-4 h-4" />}
                        </button>

                        <div>
                          <h4 className={`font-semibold text-sm ${isDone ? 'line-through text-slate-400' : 'text-slate-900 dark:text-slate-100'}`}>
                            {session.title}
                          </h4>
                          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1">
                            <span>🕒 {session.startTime || '09:00'} - {session.endTime || '10:00'}</span>
                            {session.subjectName && (
                              <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 font-medium">
                                {session.subjectName}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                        isDone ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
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

        {/* Right Column: AI Recommendations & Quick Links */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center gap-2.5">
              <Bot className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <h2 className="font-bold text-lg text-slate-900 dark:text-white">AI Adaptive Strategy</h2>
            </div>
            <div className="space-y-3 text-xs">
              {(data?.aiRecommendations?.recommendations || [
                'Review high difficulty topics using active recall.',
                'Generate flashcards for quick 5-minute morning sessions.',
                'Take a mock practice quiz to test retention.'
              ]).map((rec, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 flex items-start gap-2.5 text-slate-700 dark:text-slate-300">
                  <span className="font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">{idx + 1}.</span>
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">Quick Hub</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setActiveTab('ai-tutor')}
                className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20 text-left transition space-y-1"
              >
                <Bot className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <div className="font-semibold text-xs text-slate-800 dark:text-slate-200">Ask AI Tutor</div>
              </button>

              <button
                onClick={() => setActiveTab('subjects')}
                className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-left transition space-y-1"
              >
                <BookOpen className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <div className="font-semibold text-xs text-slate-800 dark:text-slate-200">Manage Subjects</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
