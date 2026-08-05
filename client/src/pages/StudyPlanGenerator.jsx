import React, { useState } from 'react';
import { studyPlanAPI } from '../services/api';
import { Sparkles, Calendar, Clock, ArrowRight, CheckCircle2, Zap, AlertCircle } from 'lucide-react';

export default function StudyPlanGenerator({ setActiveTab }) {
  const [title, setTitle] = useState('Final Exams Sprint Plan');
  const [targetExamDate, setTargetExamDate] = useState('');
  const [dailyHours, setDailyHours] = useState(4);
  const [generating, setGenerating] = useState(false);
  const [resultPlan, setResultPlan] = useState(null);
  const [error, setError] = useState('');

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');
    setGenerating(true);

    try {
      const res = await studyPlanAPI.generate({
        title,
        targetExamDate,
        dailyHours: parseInt(dailyHours)
      });
      setResultPlan(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate AI study plan. Make sure you have subjects created.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      {/* Banner */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-semibold text-xs">
          <Sparkles className="w-4 h-4" /> Powered by Gemini 2.5 Flash AI
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          AI Study Plan Generator
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm max-w-xl mx-auto">
          Gemini analyzes your subject weights, topic difficulty, exam timeline, and daily availability to generate an optimal revision strategy.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center gap-3 text-rose-600 dark:text-rose-400 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Input Form */}
      {!resultPlan ? (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-6">
          <form onSubmit={handleGenerate} className="space-y-6">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-2">Plan Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Midterm Exams Sprint 2026"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-2">Target Exam Date</label>
                <div className="relative">
                  <Calendar className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                  <input
                    type="date"
                    required
                    value={targetExamDate}
                    onChange={(e) => setTargetExamDate(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-2">
                  Max Daily Study Limit: <span className="text-indigo-600 dark:text-indigo-400 font-bold">{dailyHours} hours</span>
                </label>
                <div className="flex items-center gap-4 py-2">
                  <Clock className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                  <input
                    type="range"
                    min="1"
                    max="12"
                    value={dailyHours}
                    onChange={(e) => setDailyHours(e.target.value)}
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={generating}
              className="w-full py-4 rounded-2xl font-extrabold bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-xl shadow-indigo-600/30 transition flex items-center justify-center gap-3 text-base disabled:opacity-50"
            >
              {generating ? (
                <>
                  <Sparkles className="w-5 h-5 animate-spin" />
                  Analyzing Syllabus & Synthesizing Schedule...
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5" />
                  Generate AI Study Plan
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>
        </div>
      ) : (
        /* Generated Results View */
        <div className="space-y-6 animate-fade-in">
          <div className="p-6 rounded-3xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-500/30 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-400 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                AI Study Plan Successfully Generated!
              </div>
              <button
                onClick={() => setResultPlan(null)}
                className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white underline"
              >
                Regenerate New Plan
              </button>
            </div>

            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">{resultPlan.plan.title}</h2>
            <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed bg-white dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              💡 <span className="font-semibold text-indigo-600 dark:text-indigo-300">AI Strategy:</span> {resultPlan.plan.aiStrategySummary}
            </p>
          </div>

          {/* Weekly Milestones */}
          {resultPlan.weeklyMilestones?.length > 0 && (
            <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
              <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm uppercase tracking-wider">Weekly Milestones</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {resultPlan.weeklyMilestones.map((m, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">Step {idx + 1}:</span>
                    <span>{m}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Scheduled Sessions */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-slate-200 text-base">Generated Study Sessions</h3>
            <div className="space-y-3">
              {resultPlan.sessions?.map(sess => (
                <div key={sess.id} className="p-4 rounded-2xl bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{sess.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{sess.notes}</p>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="px-3 py-1 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 font-semibold border border-indigo-500/20">
                      📅 {sess.date}
                    </span>
                    <span className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                      ⏱️ {sess.durationMinutes} min
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab('calendar')}
              className="w-full py-3.5 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition text-center"
            >
              View Full Calendar & Schedule
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
