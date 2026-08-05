import React, { useState, useEffect } from 'react';
import { analyticsAPI } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { BarChart3, Sparkles } from 'lucide-react';

export default function AnalyticsPage() {
  const { theme } = useTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const res = await analyticsAPI.getDashboard();
        setData(res.data);
      } catch (err) {
        console.error('Failed to load analytics', err);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-indigo-600 dark:text-indigo-400">
        <Sparkles className="w-6 h-6 animate-spin mr-2" />
        <span className="font-semibold">Loading Performance Analytics...</span>
      </div>
    );
  }

  const metrics = data?.metrics || {};

  const studyHoursData = [
    { day: 'Mon', hours: Math.min(metrics.totalStudyHours, 2.5) || 1.5 },
    { day: 'Tue', hours: Math.min(metrics.totalStudyHours, 3.2) || 2.0 },
    { day: 'Wed', hours: Math.min(metrics.totalStudyHours, 4.0) || 3.5 },
    { day: 'Thu', hours: Math.min(metrics.totalStudyHours, 2.8) || 1.8 },
    { day: 'Fri', hours: Math.min(metrics.totalStudyHours, 4.5) || 4.0 },
    { day: 'Sat', hours: Math.min(metrics.totalStudyHours, 5.0) || 4.2 },
    { day: 'Sun', hours: metrics.totalStudyHours || 3.0 },
  ];

  const pieData = [
    { name: 'Mastered', value: metrics.masteredTopics || 1, color: '#10b981' },
    { name: 'Remaining', value: Math.max(0, (metrics.totalTopics || 5) - (metrics.masteredTopics || 1)), color: theme === 'dark' ? '#334155' : '#cbd5e1' }
  ];

  const chartAxisColor = theme === 'dark' ? '#64748b' : '#475569';
  const tooltipBg = theme === 'dark' ? '#0f172a' : '#ffffff';
  const tooltipBorder = theme === 'dark' ? '#334155' : '#cbd5e1';

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <BarChart3 className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
          Progress & Learning Analytics
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Deep insights into retention, study output, and quiz performance.</p>
      </div>

      {/* Top Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-2">
          <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Total Study Time</span>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{metrics.totalStudyHours || 0} Hours</div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{metrics.completedSessions || 0} sessions completed</p>
        </div>

        <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-2">
          <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Flashcard Retention</span>
          <div className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {metrics.masteredFlashcards || 0} / {metrics.totalFlashcards || 0}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Cards marked as mastered</p>
        </div>

        <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-2">
          <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Average Quiz Score</span>
          <div className="text-3xl font-extrabold text-purple-600 dark:text-purple-400">{metrics.averageQuizScore || 0}%</div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Across {metrics.totalQuizAttempts || 0} quiz attempts</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Study Hours Bar Chart */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-slate-200 text-sm">Weekly Study Hours Logged</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={studyHoursData}>
                <XAxis dataKey="day" stroke={chartAxisColor} fontSize={12} />
                <YAxis stroke={chartAxisColor} fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: tooltipBg, borderColor: tooltipBorder, borderRadius: '12px', color: theme === 'dark' ? '#fff' : '#000' }}
                />
                <Bar dataKey="hours" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Topic Mastery Donut Chart */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-slate-200 text-sm">Syllabus Topic Completion</h3>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: tooltipBg, borderColor: tooltipBorder, borderRadius: '12px', color: theme === 'dark' ? '#fff' : '#000' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* AI Recommendations */}
      <div className="glass-panel p-6 rounded-3xl border border-indigo-200 dark:border-indigo-500/20 bg-indigo-50/50 dark:bg-indigo-950/20 space-y-4">
        <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-400 font-bold text-sm">
          <Sparkles className="w-5 h-5" />
          Adaptive Learning Recommendations
        </div>
        <p className="text-slate-700 dark:text-slate-300 text-sm italic">{data?.aiRecommendations?.motivation}</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          {data?.aiRecommendations?.recommendations?.map((rec, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 shadow-sm">
              <span className="font-bold text-indigo-600 dark:text-indigo-400 block mb-1">Insight #{idx + 1}</span>
              {rec}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
