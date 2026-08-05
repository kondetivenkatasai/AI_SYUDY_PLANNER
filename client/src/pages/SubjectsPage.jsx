import React, { useState, useEffect } from 'react';
import { subjectsAPI } from '../services/api';
import Modal from '../components/Modal';
import {
  BookOpen,
  Plus,
  Trash2,
  Sparkles,
  Layers,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export default function SubjectsPage({ setActiveTab }) {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedSubject, setExpandedSubject] = useState(null);

  // Modal states
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);

  // Form states
  const [subjectForm, setSubjectForm] = useState({ name: '', color: '#6366f1', priority: 'Medium', examDate: '' });
  const [topicForm, setTopicForm] = useState({ title: '', description: '', difficulty: 'Medium', estimatedHours: 2, status: 'Not Started' });

  const loadSubjects = async () => {
    try {
      const res = await subjectsAPI.getAll();
      setSubjects(res.data || []);
      if (res.data.length > 0 && !expandedSubject) {
        setExpandedSubject(res.data[0].id);
      }
    } catch (err) {
      console.error('Failed to load subjects', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubjects();
  }, []);

  const handleCreateSubject = async (e) => {
    e.preventDefault();
    try {
      await subjectsAPI.createSubject(subjectForm);
      setIsSubjectModalOpen(false);
      setSubjectForm({ name: '', color: '#6366f1', priority: 'Medium', examDate: '' });
      loadSubjects();
    } catch (err) {
      console.error('Failed to create subject', err);
    }
  };

  const handleDeleteSubject = async (id) => {
    if (!window.confirm('Delete subject and all its topics?')) return;
    try {
      await subjectsAPI.deleteSubject(id);
      loadSubjects();
    } catch (err) {
      console.error('Failed to delete subject', err);
    }
  };

  const handleCreateTopic = async (e) => {
    e.preventDefault();
    try {
      await subjectsAPI.createTopic({ ...topicForm, subjectId: selectedSubjectId });
      setIsTopicModalOpen(false);
      setTopicForm({ title: '', description: '', difficulty: 'Medium', estimatedHours: 2, status: 'Not Started' });
      loadSubjects();
    } catch (err) {
      console.error('Failed to create topic', err);
    }
  };

  const handleUpdateTopicStatus = async (topicId, newStatus) => {
    try {
      await subjectsAPI.updateTopic(topicId, { status: newStatus });
      loadSubjects();
    } catch (err) {
      console.error('Failed to update topic status', err);
    }
  };

  const handleDeleteTopic = async (topicId) => {
    try {
      await subjectsAPI.deleteTopic(topicId);
      loadSubjects();
    } catch (err) {
      console.error('Failed to delete topic', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-indigo-600 dark:text-indigo-400">
        <Sparkles className="w-6 h-6 animate-spin mr-2" />
        <span className="font-semibold">Loading Subjects & Topics...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
            Subject & Topic Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Organize your academic syllabus and track unit-level mastery.</p>
        </div>

        <button
          onClick={() => setIsSubjectModalOpen(true)}
          className="px-4 py-2.5 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition flex items-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" /> Add New Subject
        </button>
      </div>

      {subjects.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
          <Layers className="w-12 h-12 text-slate-400 dark:text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">No Subjects Added Yet</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Get started by creating your first subject (e.g., Computer Science, Calculus, Physics) and adding topics.
          </p>
          <button
            onClick={() => setIsSubjectModalOpen(true)}
            className="px-5 py-2.5 rounded-xl font-bold bg-indigo-600 text-white text-sm shadow-lg shadow-indigo-600/30"
          >
            Add First Subject
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {subjects.map(subject => {
            const isExpanded = expandedSubject === subject.id;
            const topicCount = subject.topics?.length || 0;
            const masteredCount = subject.topics?.filter(t => t.status === 'Mastered').length || 0;
            const percent = topicCount > 0 ? Math.round((masteredCount / topicCount) * 100) : 0;

            return (
              <div
                key={subject.id}
                className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transition"
              >
                {/* Subject Header */}
                <div
                  onClick={() => setExpandedSubject(isExpanded ? null : subject.id)}
                  className="p-5 flex items-center justify-between cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800/40 transition"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shadow-md"
                      style={{ backgroundColor: subject.color || '#6366f1' }}
                    >
                      {subject.name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-lg">{subject.name}</h3>
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md ${
                          subject.priority === 'High' ? 'bg-rose-500/20 text-rose-600 dark:text-rose-300 border border-rose-500/30' :
                          subject.priority === 'Medium' ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/30' :
                          'bg-slate-500/20 text-slate-600 dark:text-slate-300 border border-slate-500/30'
                        }`}>
                          {subject.priority} Priority
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 mt-1">
                        <span>{topicCount} Topics</span>
                        <span>•</span>
                        <span>Exam: {subject.examDate || 'Not set'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="hidden sm:flex items-center gap-3">
                      <div className="w-32 bg-slate-200 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-indigo-500 h-full rounded-full transition-all"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{percent}%</span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedSubjectId(subject.id);
                        setIsTopicModalOpen(true);
                      }}
                      className="p-2 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 border border-indigo-500/20 text-xs font-semibold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Topic
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSubject(subject.id);
                      }}
                      className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 transition"
                      title="Delete Subject"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    {isExpanded ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                  </div>
                </div>

                {/* Topics Drawer */}
                {isExpanded && (
                  <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-5 space-y-3">
                    {topicCount === 0 ? (
                      <div className="text-center py-6 text-slate-500 dark:text-slate-400 text-xs">
                        No topics added under {subject.name} yet. Click "+ Topic" above.
                      </div>
                    ) : (
                      subject.topics.map(topic => (
                        <div
                          key={topic.id}
                          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-slate-900 dark:text-slate-200 text-sm">{topic.title}</h4>
                              <span className={`text-[10px] px-2 py-0.5 rounded font-medium ${
                                topic.difficulty === 'Hard' ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400' :
                                topic.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' :
                                'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                              }`}>
                                {topic.difficulty}
                              </span>
                            </div>
                            {topic.description && (
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{topic.description}</p>
                            )}
                          </div>

                          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                            <select
                              value={topic.status}
                              onChange={(e) => handleUpdateTopicStatus(topic.id, e.target.value)}
                              className={`text-xs font-semibold px-3 py-1.5 rounded-lg border focus:outline-none transition ${
                                topic.status === 'Mastered' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' :
                                topic.status === 'In Progress' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30' :
                                'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                              }`}
                            >
                              <option value="Not Started">Not Started</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Mastered">Mastered</option>
                            </select>

                            <button
                              onClick={() => setActiveTab('ai-tutor')}
                              className="p-1.5 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/10 transition"
                              title="Study with AI Tutor"
                            >
                              <Sparkles className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => handleDeleteTopic(topic.id)}
                              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 transition"
                              title="Delete Topic"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Create Subject */}
      <Modal isOpen={isSubjectModalOpen} onClose={() => setIsSubjectModalOpen(false)} title="Create New Subject">
        <form onSubmit={handleCreateSubject} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">Subject Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Organic Chemistry"
              value={subjectForm.name}
              onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">Priority</label>
              <select
                value={subjectForm.priority}
                onChange={(e) => setSubjectForm({ ...subjectForm, priority: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">Color Theme</label>
              <input
                type="color"
                value={subjectForm.color}
                onChange={(e) => setSubjectForm({ ...subjectForm, color: e.target.value })}
                className="w-full h-11 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl cursor-pointer"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">Target Exam Date</label>
            <input
              type="date"
              value={subjectForm.examDate}
              onChange={(e) => setSubjectForm({ ...subjectForm, examDate: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition"
          >
            Create Subject
          </button>
        </form>
      </Modal>

      {/* Modal: Create Topic */}
      <Modal isOpen={isTopicModalOpen} onClose={() => setIsTopicModalOpen(false)} title="Add Topic to Subject">
        <form onSubmit={handleCreateTopic} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">Topic Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Reaction Kinetics"
              value={topicForm.title}
              onChange={(e) => setTopicForm({ ...topicForm, title: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">Description / Key Notes</label>
            <textarea
              placeholder="Brief summary of concepts covered..."
              value={topicForm.description}
              onChange={(e) => setTopicForm({ ...topicForm, description: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 h-20"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">Difficulty</label>
              <select
                value={topicForm.difficulty}
                onChange={(e) => setTopicForm({ ...topicForm, difficulty: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">Estimated Hours</label>
              <input
                type="number"
                min="1"
                max="20"
                value={topicForm.estimatedHours}
                onChange={(e) => setTopicForm({ ...topicForm, estimatedHours: parseInt(e.target.value) })}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition"
          >
            Add Topic
          </button>
        </form>
      </Modal>
    </div>
  );
}
