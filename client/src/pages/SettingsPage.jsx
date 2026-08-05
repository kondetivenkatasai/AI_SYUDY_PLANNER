import React, { useState, useEffect } from 'react';
import { settingsAPI } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { Settings as SettingsIcon, Key, Clock, Sparkles, CheckCircle2, Moon, Sun } from 'lucide-react';

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const [settings, setSettings] = useState({
    studyHoursPerDay: 4,
    preferredStudyTime: 'Morning',
    learningStyle: 'Visual',
    notificationsEnabled: true,
    geminiApiKey: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await settingsAPI.get();
        if (res.data) {
          setSettings({
            studyHoursPerDay: res.data.studyHoursPerDay || 4,
            preferredStudyTime: res.data.preferredStudyTime || 'Morning',
            learningStyle: res.data.learningStyle || 'Visual',
            notificationsEnabled: res.data.notificationsEnabled ?? true,
            geminiApiKey: res.data.geminiApiKey || ''
          });
        }
      } catch (err) {
        console.error('Failed to load settings', err);
      } finally {
        setLoading(false);
      }
    }
    fetchSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);

    try {
      await settingsAPI.update(settings);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to save settings', err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-indigo-600 dark:text-indigo-400">
        <Sparkles className="w-6 h-6 animate-spin mr-2" />
        <span className="font-semibold">Loading Settings...</span>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <SettingsIcon className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
          Settings & Preferences
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Configure your daily study limits, learning style, and Gemini API keys.</p>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 text-emerald-600 dark:text-emerald-400 text-sm">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>Settings saved successfully!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Gemini API Key */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-indigo-200 dark:border-indigo-500/20 bg-indigo-50/50 dark:bg-indigo-950/10 space-y-4">
          <div className="flex items-center gap-2.5">
            <Key className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="font-bold text-base text-slate-900 dark:text-white">Google Gemini API Key</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Provide your personal Gemini API Key from Google AI Studio to use dedicated quota for AI Study Generation & AI Tutor chat.
          </p>
          <input
            type="password"
            placeholder="AIzaSy..."
            value={settings.geminiApiKey}
            onChange={(e) => setSettings({ ...settings, geminiApiKey: e.target.value })}
            className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
          />
        </div>

        {/* Study Goals */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-6">
          <h2 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Study Routine & Preferences
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-2">
                Preferred Study Time
              </label>
              <select
                value={settings.preferredStudyTime}
                onChange={(e) => setSettings({ ...settings, preferredStudyTime: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              >
                <option value="Early Morning">Early Morning (6 AM - 9 AM)</option>
                <option value="Morning">Morning (9 AM - 12 PM)</option>
                <option value="Afternoon">Afternoon (1 PM - 5 PM)</option>
                <option value="Evening">Evening (6 PM - 10 PM)</option>
                <option value="Night Owl">Night Owl (10 PM - 2 AM)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-2">
                Primary Learning Style
              </label>
              <select
                value={settings.learningStyle}
                onChange={(e) => setSettings({ ...settings, learningStyle: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              >
                <option value="Visual">Visual (Mind maps & Diagrams)</option>
                <option value="Auditory">Auditory & Discussion</option>
                <option value="Reading/Writing">Reading & Writing Notes</option>
                <option value="Kinesthetic">Kinesthetic & Practice Problems</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-2">
              Default Target Study Limit per Day ({settings.studyHoursPerDay} hrs)
            </label>
            <input
              type="range"
              min="1"
              max="12"
              value={settings.studyHoursPerDay}
              onChange={(e) => setSettings({ ...settings, studyHoursPerDay: parseInt(e.target.value) })}
              className="w-full accent-indigo-500 cursor-pointer"
            />
          </div>
        </div>

        {/* UI Theme Toggle */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">Appearance Mode</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Switch between dark and light themes.</p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2"
          >
            {theme === 'dark' ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
            {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
          </button>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-4 rounded-2xl font-extrabold bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-600/30 transition text-center text-sm disabled:opacity-50"
        >
          {saving ? 'Saving Preferences...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
