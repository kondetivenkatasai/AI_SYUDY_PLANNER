import React, { useState, useEffect } from 'react';
import { studyPlanAPI, subjectsAPI } from '../services/api';
import Modal from '../components/Modal';
import {
  Calendar as CalendarIcon,
  Plus,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

export default function CalendarPage() {
  const [sessions, setSessions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New custom session form state
  const [sessionForm, setSessionForm] = useState({
    title: '',
    subjectId: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '10:00',
    durationMinutes: 60,
    notes: ''
  });

  const loadCalendarData = async () => {
    try {
      const [sessRes, subRes] = await Promise.all([
        studyPlanAPI.getSessions(),
        subjectsAPI.getAll()
      ]);
      setSessions(sessRes.data || []);
      setSubjects(subRes.data || []);
    } catch (err) {
      console.error('Failed to load calendar data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCalendarData();
  }, []);

  const handleToggleSessionStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'Completed' ? 'Pending' : 'Completed';
    try {
      await studyPlanAPI.updateSessionStatus(id, { status: nextStatus });
      setSessions(prev =>
        prev.map(s => (s.id === id ? { ...s, status: nextStatus } : s))
      );
    } catch (err) {
      console.error('Failed to update session status', err);
    }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    try {
      await studyPlanAPI.createCustomSession({
        ...sessionForm,
        subjectId: sessionForm.subjectId ? parseInt(sessionForm.subjectId) : null
      });
      setIsModalOpen(false);
      setSessionForm({
        title: '',
        subjectId: '',
        date: new Date().toISOString().split('T')[0],
        startTime: '09:00',
        endTime: '10:00',
        durationMinutes: 60,
        notes: ''
      });
      loadCalendarData();
    } catch (err) {
      console.error('Failed to create custom session', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-indigo-600 dark:text-indigo-400">
        <Sparkles className="w-6 h-6 animate-spin mr-2" />
        <span className="font-semibold">Loading Calendar Schedule...</span>
      </div>
    );
  }

  // Generate next 7 days for calendar strip
  const today = new Date();
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(today.getTime() + i * 86400000);
    const dateStr = d.toISOString().split('T')[0];
    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayNum = d.getDate();
    days.push({ dateStr, dayName, dayNum });
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarIcon className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
            Calendar & Revision Schedule
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Track upcoming study blocks, exam countdowns, and daily revisions.</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition flex items-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" /> Add Custom Event
        </button>
      </div>

      {/* Week Strip */}
      <div className="grid grid-cols-7 gap-2 sm:gap-4">
        {days.map(d => {
          const daySessions = sessions.filter(s => s.date === d.dateStr);
          const isToday = d.dateStr === today.toISOString().split('T')[0];

          return (
            <div
              key={d.dateStr}
              className={`p-3 sm:p-4 rounded-2xl border text-center transition ${
                isToday
                  ? 'bg-indigo-500/10 dark:bg-indigo-600/20 border-indigo-500 shadow-lg shadow-indigo-500/10'
                  : 'glass-panel border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">{d.dayName}</div>
              <div className={`text-xl sm:text-2xl font-extrabold mt-1 ${isToday ? 'text-indigo-600 dark:text-indigo-300' : 'text-slate-900 dark:text-white'}`}>
                {d.dayNum}
              </div>
              <div className="mt-2 flex items-center justify-center gap-1">
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-300">{daySessions.length} sessions</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* All Scheduled Sessions List */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
        <h2 className="font-bold text-lg text-slate-900 dark:text-white">Upcoming Sessions & Exams</h2>

        {sessions.length === 0 ? (
          <div className="text-center py-10 text-slate-500 dark:text-slate-400 text-xs">
            No study sessions logged. Generate an AI plan or add a custom event above!
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map(s => {
              const isDone = s.status === 'Completed';
              return (
                <div
                  key={s.id}
                  className={`p-4 rounded-2xl border transition flex items-center justify-between gap-4 ${
                    isDone
                      ? 'bg-slate-100 dark:bg-slate-850/40 border-slate-200 dark:border-slate-800/80 opacity-60'
                      : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/60 hover:border-indigo-500/40'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <button
                      onClick={() => handleToggleSessionStatus(s.id, s.status)}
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
                        {s.title}
                      </h4>
                      <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1">
                        <span>📅 {s.date}</span>
                        <span>🕒 {s.startTime} - {s.endTime}</span>
                        {s.subjectName && (
                          <span
                            className="px-2 py-0.5 rounded-md text-white font-medium text-[11px]"
                            style={{ backgroundColor: s.subjectColor || '#6366f1' }}
                          >
                            {s.subjectName}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                    isDone ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                  }`}>
                    {s.status}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal: Add Custom Session */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Schedule Custom Study Session">
        <form onSubmit={handleCreateSession} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">Session Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Solve 2024 Past Papers"
              value={sessionForm.title}
              onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">Subject</label>
              <select
                value={sessionForm.subjectId}
                onChange={(e) => setSessionForm({ ...sessionForm, subjectId: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">None / General</option>
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">Date</label>
              <input
                type="date"
                required
                value={sessionForm.date}
                onChange={(e) => setSessionForm({ ...sessionForm, date: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">Start Time</label>
              <input
                type="time"
                value={sessionForm.startTime}
                onChange={(e) => setSessionForm({ ...sessionForm, startTime: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">End Time</label>
              <input
                type="time"
                value={sessionForm.endTime}
                onChange={(e) => setSessionForm({ ...sessionForm, endTime: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition"
          >
            Save Session
          </button>
        </form>
      </Modal>
    </div>
  );
}
