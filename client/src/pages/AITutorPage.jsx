import React, { useState, useEffect } from 'react';
import { aiTutorAPI, subjectsAPI } from '../services/api';
import ReactMarkdown from 'react-markdown';
import {
  Bot,
  FileText,
  Layers,
  HelpCircle,
  Send,
  Sparkles,
  CheckCircle,
  XCircle,
  Award
} from 'lucide-react';

export default function AITutorPage() {
  const [activeSubTab, setActiveSubTab] = useState('chat');
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState('');

  // 1. Chat states
  const [chatMessages, setChatMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // 2. Notes states
  const [notesContent, setNotesContent] = useState('');
  const [notesLoading, setNotesLoading] = useState(false);

  // 3. Flashcards states
  const [flashcards, setFlashcards] = useState([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [cardsLoading, setCardsLoading] = useState(false);

  // 4. Quiz states
  const [quiz, setQuiz] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizLoading, setQuizLoading] = useState(false);

  // Load subjects
  useEffect(() => {
    async function fetchSubjects() {
      try {
        const res = await subjectsAPI.getAll();
        setSubjects(res.data || []);
        if (res.data.length > 0) {
          setSelectedSubjectId(res.data[0].id.toString());
          if (res.data[0].topics?.length > 0) {
            setSelectedTopicId(res.data[0].topics[0].id.toString());
          }
        }
      } catch (err) {
        console.error('Failed to load subjects', err);
      }
    }
    fetchSubjects();
  }, []);

  // Load subtab content when subject/topic or subtab changes
  useEffect(() => {
    if (activeSubTab === 'chat') {
      loadChatHistory();
    } else if (activeSubTab === 'notes') {
      loadNotes();
    } else if (activeSubTab === 'flashcards') {
      loadFlashcards();
    }
  }, [activeSubTab, selectedSubjectId, selectedTopicId]);

  const loadChatHistory = async () => {
    try {
      const res = await aiTutorAPI.getChatHistory({
        subjectId: selectedSubjectId,
        topicId: selectedTopicId
      });
      setChatMessages(res.data || []);
    } catch (err) {
      console.error('Failed to load chat history', err);
    }
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || chatLoading) return;

    const userMsg = inputMessage;
    setInputMessage('');
    setChatMessages(prev => [...prev, { id: Date.now(), sender: 'user', message: userMsg }]);
    setChatLoading(true);

    try {
      const res = await aiTutorAPI.sendChatMessage({
        subjectId: selectedSubjectId ? parseInt(selectedSubjectId) : null,
        topicId: selectedTopicId ? parseInt(selectedTopicId) : null,
        message: userMsg
      });
      setChatMessages(prev => [...prev, res.data]);
    } catch (err) {
      setChatMessages(prev => [
        ...prev,
        { id: Date.now(), sender: 'ai', message: '⚠️ Sorry, AI Tutor failed to respond. Check API Key in settings.' }
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const loadNotes = async () => {
    setNotesLoading(true);
    try {
      const res = await aiTutorAPI.getNotes({
        subjectId: selectedSubjectId,
        topicId: selectedTopicId
      });
      setNotesContent(res.data.notes);
    } catch (err) {
      setNotesContent('Failed to load notes.');
    } finally {
      setNotesLoading(false);
    }
  };

  const loadFlashcards = async () => {
    setCardsLoading(true);
    setCardIndex(0);
    setIsFlipped(false);
    try {
      const res = await aiTutorAPI.getFlashcards({
        subjectId: selectedSubjectId,
        topicId: selectedTopicId
      });
      setFlashcards(res.data || []);
    } catch (err) {
      console.error('Failed to load flashcards', err);
    } finally {
      setCardsLoading(false);
    }
  };

  const handleToggleFlashcardMastered = async (cardId) => {
    try {
      const res = await aiTutorAPI.toggleFlashcard(cardId);
      setFlashcards(prev =>
        prev.map(c => (c.id === cardId ? { ...c, mastered: res.data.mastered } : c))
      );
    } catch (err) {
      console.error('Failed to toggle flashcard', err);
    }
  };

  const handleGenerateQuiz = async () => {
    setQuizLoading(true);
    setQuiz(null);
    setSelectedAnswers({});
    setQuizSubmitted(false);

    try {
      const res = await aiTutorAPI.generateQuiz({
        subjectId: selectedSubjectId ? parseInt(selectedSubjectId) : null,
        topicId: selectedTopicId ? parseInt(selectedTopicId) : null,
        count: 5
      });
      setQuiz(res.data);
    } catch (err) {
      console.error('Quiz error', err);
    } finally {
      setQuizLoading(false);
    }
  };

  const handleSelectQuizAnswer = (qId, optionIdx) => {
    if (quizSubmitted) return;
    setSelectedAnswers(prev => ({ ...prev, [qId]: optionIdx }));
  };

  const handleSubmitQuiz = async () => {
    if (!quiz || quizSubmitted) return;
    setQuizSubmitted(true);

    let score = 0;
    quiz.questions.forEach(q => {
      if (selectedAnswers[q.id] === q.correctAnswerIndex) score++;
    });

    try {
      await aiTutorAPI.submitQuizAttempt({
        quizId: quiz.id,
        score,
        totalQuestions: quiz.questions.length,
        answers: selectedAnswers
      });
    } catch (err) {
      console.error('Failed to submit attempt', err);
    }
  };

  const currentSubjectObj = subjects.find(s => s.id.toString() === selectedSubjectId);
  const currentTopics = currentSubjectObj?.topics || [];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Subject/Topic Filter Controls */}
      <div className="glass-panel p-5 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Bot className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
            AI Tutor Suite
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Interactive Gemini assistant with instant notes, flashcards, and quizzes.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedSubjectId}
            onChange={(e) => {
              setSelectedSubjectId(e.target.value);
              const sub = subjects.find(s => s.id.toString() === e.target.value);
              if (sub?.topics?.length > 0) setSelectedTopicId(sub.topics[0].id.toString());
              else setSelectedTopicId('');
            }}
            className="px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Subjects</option>
            {subjects.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>

          <select
            value={selectedTopicId}
            onChange={(e) => setSelectedTopicId(e.target.value)}
            className="px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Topics</option>
            {currentTopics.map(t => (
              <option key={t.id} value={t.id}>{t.title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Subtab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('chat')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition ${
            activeSubTab === 'chat'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Bot className="w-4 h-4" /> AI Chat Assistant
        </button>

        <button
          onClick={() => setActiveSubTab('notes')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition ${
            activeSubTab === 'notes'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" /> AI Topic Notes
        </button>

        <button
          onClick={() => setActiveSubTab('flashcards')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition ${
            activeSubTab === 'flashcards'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" /> Flashcards Deck
        </button>

        <button
          onClick={() => setActiveSubTab('quiz')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition ${
            activeSubTab === 'quiz'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <HelpCircle className="w-4 h-4" /> Interactive Quiz
        </button>
      </div>

      {/* TAB 1: CHAT */}
      {activeSubTab === 'chat' && (
        <div className="glass-panel rounded-3xl border border-slate-200 dark:border-slate-800 h-[650px] flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span className="font-bold text-sm text-slate-800 dark:text-slate-200">Socratic AI Tutor</span>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">Contextualized for selected topic</span>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {chatMessages.length === 0 ? (
              <div className="text-center py-20 text-slate-500 dark:text-slate-400 space-y-3">
                <Bot className="w-12 h-12 mx-auto text-indigo-600 dark:text-indigo-400 opacity-60" />
                <p className="font-bold text-slate-800 dark:text-slate-200 text-sm">Ask your AI Tutor anything!</p>
                <p className="text-xs max-w-sm mx-auto">
                  "Explain this topic simply", "Give me a real-world example", or "Help me solve a practice problem."
                </p>
              </div>
            ) : (
              chatMessages.map(msg => (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.sender === 'ai' && (
                    <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white flex-shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-xl p-4 rounded-2xl text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-indigo-600 text-white rounded-br-none'
                        : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-none shadow-sm'
                    }`}
                  >
                    {msg.sender === 'ai' ? (
                      <ReactMarkdown className="prose dark:prose-invert max-w-none text-xs sm:text-sm">
                        {msg.message}
                      </ReactMarkdown>
                    ) : (
                      msg.message
                    )}
                  </div>
                </div>
              ))
            )}

            {chatLoading && (
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 text-xs font-semibold p-3">
                <Sparkles className="w-4 h-4 animate-spin" /> Gemini is thinking...
              </div>
            )}
          </div>

          <form onSubmit={handleSendChat} className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 flex items-center gap-3">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask a question about this topic..."
              className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={chatLoading || !inputMessage.trim()}
              className="px-5 py-3 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: NOTES */}
      {activeSubTab === 'notes' && (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 min-h-[500px]">
          {notesLoading ? (
            <div className="flex items-center justify-center min-h-[300px] text-indigo-600 dark:text-indigo-400">
              <Sparkles className="w-6 h-6 animate-spin mr-2" />
              <span className="font-semibold">Synthesizing Notes with Gemini...</span>
            </div>
          ) : (
            <div className="prose dark:prose-invert max-w-none text-slate-800 dark:text-slate-200">
              <ReactMarkdown>{notesContent}</ReactMarkdown>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: FLASHCARDS */}
      {activeSubTab === 'flashcards' && (
        <div className="max-w-2xl mx-auto space-y-6">
          {cardsLoading ? (
            <div className="flex items-center justify-center min-h-[300px] text-indigo-600 dark:text-indigo-400">
              <Sparkles className="w-6 h-6 animate-spin mr-2" />
              <span className="font-semibold">Generating Flashcards Deck...</span>
            </div>
          ) : flashcards.length === 0 ? (
            <div className="text-center py-16 text-slate-500 dark:text-slate-400 glass-panel rounded-3xl p-6 border border-slate-200 dark:border-slate-800">
              <Layers className="w-12 h-12 mx-auto mb-3 text-indigo-600 dark:text-indigo-400 opacity-60" />
              <p className="font-bold text-slate-800 dark:text-slate-200">No flashcards generated yet</p>
              <button
                onClick={loadFlashcards}
                className="mt-4 px-5 py-2.5 rounded-xl font-bold bg-indigo-600 text-white text-xs"
              >
                Generate Deck with AI
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-2">
                <span>Card {cardIndex + 1} of {flashcards.length}</span>
                <span className="text-indigo-600 dark:text-indigo-400 font-semibold">Click card to flip</span>
              </div>

              {/* 3D Flip Card */}
              <div
                onClick={() => setIsFlipped(!isFlipped)}
                className="perspective-1000 cursor-pointer h-80"
              >
                <div
                  className={`relative w-full h-full duration-500 transform-style-3d glass-panel rounded-3xl border border-slate-200 dark:border-slate-700/80 p-8 flex flex-col justify-between shadow-2xl transition-transform ${
                    isFlipped ? 'rotate-y-180 bg-slate-100 dark:bg-slate-850' : 'bg-white dark:bg-slate-900'
                  }`}
                >
                  {/* Front Side */}
                  <div className={`absolute inset-0 p-8 flex flex-col justify-between backface-hidden ${isFlipped ? 'hidden' : 'flex'}`}>
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Question</span>
                    <div className="text-xl font-extrabold text-slate-900 dark:text-slate-100 text-center my-auto">
                      {flashcards[cardIndex]?.front}
                    </div>
                    <div className="text-center text-xs text-slate-500 dark:text-slate-400">Tap to view answer</div>
                  </div>

                  {/* Back Side */}
                  <div className={`absolute inset-0 p-8 flex flex-col justify-between backface-hidden rotate-y-180 ${!isFlipped ? 'hidden' : 'flex'}`}>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Answer / Explanation</span>
                    <div className="text-base text-slate-800 dark:text-slate-200 text-center my-auto leading-relaxed">
                      {flashcards[cardIndex]?.back}
                    </div>
                    <div className="text-center text-xs text-slate-500 dark:text-slate-400">Tap to return</div>
                  </div>
                </div>
              </div>

              {/* Card Controls */}
              <div className="flex items-center justify-between gap-4">
                <button
                  disabled={cardIndex === 0}
                  onClick={() => {
                    setCardIndex(prev => Math.max(0, prev - 1));
                    setIsFlipped(false);
                  }}
                  className="px-5 py-2.5 rounded-xl font-bold bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  onClick={() => handleToggleFlashcardMastered(flashcards[cardIndex]?.id)}
                  className={`px-4 py-2.5 rounded-xl font-bold text-xs border transition ${
                    flashcards[cardIndex]?.mastered
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {flashcards[cardIndex]?.mastered ? '✓ Mastered' : 'Mark Mastered'}
                </button>

                <button
                  disabled={cardIndex === flashcards.length - 1}
                  onClick={() => {
                    setCardIndex(prev => Math.min(flashcards.length - 1, prev + 1));
                    setIsFlipped(false);
                  }}
                  className="px-5 py-2.5 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-500 text-white text-xs disabled:opacity-40 shadow-lg shadow-indigo-600/30"
                >
                  Next Card
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: QUIZ */}
      {activeSubTab === 'quiz' && (
        <div className="max-w-3xl mx-auto space-y-6">
          {!quiz ? (
            <div className="glass-panel p-10 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
              <HelpCircle className="w-12 h-12 mx-auto text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Generate Practice Quiz</h2>
              <p className="text-slate-500 dark:text-slate-400 text-xs max-w-md mx-auto">
                Test your topic recall with AI multiple choice questions. Receive instant scoring and explanations.
              </p>
              <button
                onClick={handleGenerateQuiz}
                disabled={quizLoading}
                className="px-6 py-3 rounded-xl font-extrabold bg-indigo-600 hover:bg-indigo-500 text-white text-sm shadow-lg shadow-indigo-600/30 transition"
              >
                {quizLoading ? 'Creating Quiz...' : 'Start 5-Question Quiz'}
              </button>
            </div>
          ) : (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center justify-between">
                <h2 className="font-extrabold text-xl text-slate-900 dark:text-white">{quiz.title}</h2>
                <button
                  onClick={handleGenerateQuiz}
                  className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Generate New Quiz
                </button>
              </div>

              <div className="space-y-6">
                {quiz.questions?.map((q, idx) => (
                  <div key={q.id || idx} className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
                    <div className="font-bold text-slate-900 dark:text-slate-100 text-sm sm:text-base flex items-start gap-2">
                      <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">Q{idx + 1}.</span>
                      <span>{q.question}</span>
                    </div>

                    <div className="space-y-2.5">
                      {q.options?.map((opt, oIdx) => {
                        const isSelected = selectedAnswers[q.id] === oIdx;
                        const isCorrect = q.correctAnswerIndex === oIdx;

                        let style = 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800';
                        if (quizSubmitted) {
                          if (isCorrect) style = 'bg-emerald-500/20 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-semibold';
                          else if (isSelected) style = 'bg-rose-500/20 border-rose-500 text-rose-700 dark:text-rose-300 font-semibold';
                        } else if (isSelected) {
                          style = 'bg-indigo-500/20 border-indigo-500 text-indigo-800 dark:text-indigo-200 font-semibold';
                        }

                        return (
                          <button
                            key={oIdx}
                            onClick={() => handleSelectQuizAnswer(q.id, oIdx)}
                            className={`w-full p-3.5 rounded-xl border text-left text-xs sm:text-sm transition flex items-center justify-between ${style}`}
                          >
                            <span>{opt}</span>
                            {quizSubmitted && isCorrect && <CheckCircle className="w-4 h-4 text-emerald-500" />}
                            {quizSubmitted && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-500" />}
                          </button>
                        );
                      })}
                    </div>

                    {quizSubmitted && q.explanation && (
                      <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                        <div className="font-semibold text-indigo-600 dark:text-indigo-400">Explanation:</div>
                        <p>{q.explanation}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {!quizSubmitted ? (
                <button
                  onClick={handleSubmitQuiz}
                  className="w-full py-4 rounded-2xl font-extrabold bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-600/30 transition text-center"
                >
                  Submit & Score Quiz
                </button>
              ) : (
                <div className="p-6 rounded-3xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-500/30 text-center space-y-2">
                  <Award className="w-10 h-10 text-amber-500 mx-auto" />
                  <h3 className="font-extrabold text-xl text-slate-900 dark:text-white">Quiz Attempt Recorded!</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">Great effort! Scores have been added to your Progress Analytics.</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
