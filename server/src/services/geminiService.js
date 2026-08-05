import { GoogleGenAI } from '@google/genai';

function getAiClient(customApiKey) {
  const apiKey = customApiKey || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

export async function generateStudyPlan({ examDate, dailyHours, subjects, topics, learningStyle, customApiKey }) {
  const ai = getAiClient(customApiKey);
  
  const prompt = `You are an expert AI Study Planner. Create a structured, personalized study plan.
Context:
- Target Exam Date: ${examDate || 'In 30 days'}
- Daily Study Limit: ${dailyHours || 4} hours
- Learning Style: ${learningStyle || 'Visual & Structured'}
- Subjects & Topics: ${JSON.stringify(subjects.map(s => ({
    name: s.name,
    priority: s.priority,
    topics: topics.filter(t => t.subjectId === s.id).map(t => ({ title: t.title, difficulty: t.difficulty, status: t.status }))
  })))}

Respond STRICTLY with valid JSON in the following schema:
{
  "strategySummary": "A concise breakdown of the overall strategy and recommendations",
  "weeklyMilestones": ["Milestone 1", "Milestone 2", "Milestone 3"],
  "sessions": [
    {
      "date": "YYYY-MM-DD",
      "title": "Study session title",
      "subjectName": "Subject Name",
      "topicTitle": "Topic Title",
      "durationMinutes": 60,
      "startTime": "09:00",
      "endTime": "10:00",
      "notes": "Key focus area for session"
    }
  ]
}
Generate sessions for the next 7 days based on the current date (${new Date().toISOString().split('T')[0]}). Ensure realistic workload per day total not exceeding ${dailyHours} hours.`;

  if (!ai) {
    // Fallback template plan if API Key is not set
    const today = new Date();
    const mockSessions = [];
    for (let i = 0; i < 7; i++) {
      const dateStr = new Date(today.getTime() + i * 86400000).toISOString().split('T')[0];
      const sub = subjects[i % subjects.length] || { name: 'Core Revision', id: 1 };
      const subTopics = topics.filter(t => t.subjectId === sub.id);
      const top = subTopics[i % Math.max(1, subTopics.length)] || { title: 'Foundational Concepts' };

      mockSessions.push({
        date: dateStr,
        title: `${sub.name}: ${top.title}`,
        subjectName: sub.name,
        topicTitle: top.title,
        durationMinutes: 90,
        startTime: '09:00',
        endTime: '10:30',
        notes: `Focus on active recall and problem solving for ${top.title}.`
      });
    }
    return {
      strategySummary: "AI Study Strategy (API Key missing - demo mode generated): Prioritize high-weightage topics first, using 90-minute deep work blocks separated by 15-minute breaks.",
      weeklyMilestones: ["Complete core foundations in 3 days", "Master medium difficulty topics", "Full practice test and flashcard review"],
      sessions: mockSessions
    };
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });

    const result = JSON.parse(response.text);
    return result;
  } catch (error) {
    console.error('Gemini Study Plan Error:', error);
    throw new Error('Failed to generate AI study plan. Check your Gemini API key.');
  }
}

export async function generateTopicNotes({ subjectName, topicTitle, topicDescription, customApiKey }) {
  const ai = getAiClient(customApiKey);

  const prompt = `You are a world-class academic tutor. Create comprehensive, beautifully structured study notes in Markdown format for:
Subject: ${subjectName}
Topic: ${topicTitle}
Context/Description: ${topicDescription || 'General key concepts and applications'}

Include:
1. Executive Summary & Core Concept Overview
2. Key Definitions & Important Formulas/Principles
3. Step-by-Step Breakdown & Examples
4. Common Pitfalls & Exam Tips
5. Quick Review Flash Summaries`;

  if (!ai) {
    return `# ${topicTitle} (${subjectName}) - Study Notes

## 1. Executive Summary
*Note: Demo notes (add GEMINI_API_KEY for live AI content).*

This topic forms a foundational pillar of **${subjectName}**. Mastering these principles allows for rapid problem solving and deep analytical comprehension.

## 2. Key Concepts & Definitions
- **Core Principle**: Essential mechanism underlying ${topicTitle}.
- **Key Formula / Axiom**: $E = MC^2$ or standard foundational equation.
- **Critical Variable**: Key metric to track during problem solving.

## 3. Step-by-Step Breakdown
1. **Analyze the problem statement** and isolate given parameters.
2. **Apply core theorem** to simplify equations.
3. **Verify boundary conditions** to avoid standard edge-case errors.

## 4. Exam Tips & Pitfalls
> 💡 **Tip:** Always double-check unit conversions before starting calculations!
> ⚠️ **Pitfall:** Do not confuse initial conditions with steady-state values.
`;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });
    return response.text;
  } catch (error) {
    console.error('Gemini Notes Error:', error);
    throw new Error('Failed to generate AI notes.');
  }
}

export async function generateFlashcards({ subjectName, topicTitle, count = 5, customApiKey }) {
  const ai = getAiClient(customApiKey);

  const prompt = `Generate ${count} high-yield study flashcards for:
Subject: ${subjectName}
Topic: ${topicTitle}

Respond STRICTLY with valid JSON array of objects:
[
  {
    "front": "Question or prompt on front of card",
    "back": "Clear, concise answer or explanation on back"
  }
]`;

  if (!ai) {
    return [
      { front: `What is the core definition of ${topicTitle}?`, back: `It represents the fundamental concept in ${subjectName} responsible for system balance.` },
      { front: `What is the most common mistake when studying ${topicTitle}?`, back: `Failing to check initial assumptions and neglecting edge cases.` },
      { front: `How do you apply ${topicTitle} in practical exams?`, back: `Identify key variables, apply the standard theorem, and simplify step-by-step.` },
      { front: `What formula is key to ${topicTitle}?`, back: `Standard relationship: Result = Base * Rate (or subject specific equation).` },
      { front: `What are 2 real-world applications of ${topicTitle}?`, back: `1. Systems optimization. 2. Performance analytical modeling.` }
    ];
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error('Gemini Flashcards Error:', error);
    throw new Error('Failed to generate AI flashcards.');
  }
}

export async function generateQuiz({ subjectName, topicTitle, count = 4, customApiKey }) {
  const ai = getAiClient(customApiKey);

  const prompt = `Create a ${count}-question multiple choice quiz for:
Subject: ${subjectName}
Topic: ${topicTitle}

Respond STRICTLY with valid JSON array of objects:
[
  {
    "id": 1,
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswerIndex": 0,
    "explanation": "Detailed explanation of why this answer is correct."
  }
]`;

  if (!ai) {
    return [
      {
        id: 1,
        question: `Which statement best describes ${topicTitle}?`,
        options: [
          `It is a primary concept within ${subjectName}.`,
          `It only applies in extreme theoretical scenarios.`,
          `It has been deprecated in modern science/literature.`,
          `It is completely unrelated to ${subjectName}.`
        ],
        correctAnswerIndex: 0,
        explanation: `${topicTitle} is indeed a fundamental subject area in ${subjectName}.`
      },
      {
        id: 2,
        question: `What is the first step when solving problems in ${topicTitle}?`,
        options: [
          "Guess the answer immediately",
          "Identify parameters and clear objectives",
          "Skip the question",
          "Ignore formulas"
        ],
        correctAnswerIndex: 1,
        explanation: "Always begin by clearly identifying given inputs and target objectives."
      }
    ];
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error('Gemini Quiz Error:', error);
    throw new Error('Failed to generate AI quiz.');
  }
}

export async function chatWithTutor({ subjectName, topicTitle, history = [], userMessage, customApiKey }) {
  const ai = getAiClient(customApiKey);

  const systemInstruction = `You are anti-gravity AI Tutor, an empathetic, highly intelligent study assistant.
Target Context:
Subject: ${subjectName || 'General Academic'}
Topic: ${topicTitle || 'General Study'}

Guide the student using Socratic questioning, clear step-by-step breakdowns, code/latex snippets where relevant, and positive reinforcement. Keep answers focused, clear, and easy to read.`;

  if (!ai) {
    return `Hello! I am your AI Tutor. (API Key demo mode active). 
Regarding **${topicTitle || 'your topic'}** in **${subjectName || 'your subject'}**:
Your question: "${userMessage}"

*Answer breakdown:*
1. Key principle: Master the core underlying concept first.
2. Practical strategy: Break down complex problems into 3 manageable steps.
3. Exam tip: Practice active recall using flashcards and timed quizzes!

Feel free to add your GEMINI_API_KEY in Settings to unlock full interactive Gemini 2.5 Flash model responses!`;
  }

  try {
    const formattedContents = [
      { role: 'user', parts: [{ text: systemInstruction }] },
      ...history.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.message }]
      })),
      { role: 'user', parts: [{ text: userMessage }] }
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: formattedContents
    });

    return response.text;
  } catch (error) {
    console.error('Gemini Chat Error:', error);
    throw new Error('AI Tutor chat failed.');
  }
}

export async function generateAdaptiveRecommendations({ completedCount, totalSessions, quizScores = [], customApiKey }) {
  const ai = getAiClient(customApiKey);

  const prompt = `Analyze student progress:
- Sessions completed: ${completedCount} / ${totalSessions}
- Quiz scores (%): ${quizScores.join(', ') || 'None taken yet'}

Provide 3 personalized, high-impact study recommendations and a motivational summary.
Respond STRICTLY in JSON format:
{
  "motivation": "Motivational message",
  "recommendations": [
    "Recommendation 1",
    "Recommendation 2",
    "Recommendation 3"
  ]
}`;

  if (!ai) {
    return {
      motivation: "Great start on your learning path! Consistency yields compounding mastery.",
      recommendations: [
        "Increase focus on active recall through AI-generated flashcards.",
        "Take a 15-minute quiz after completing each topic session.",
        "Maintain your daily study streak by completing at least 1 session every morning."
      ]
    };
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });
    return JSON.parse(response.text);
  } catch (error) {
    return {
      motivation: "Keep pushing forward! Consistent practice turns effort into instinct.",
      recommendations: [
        "Review hard topics using active recall.",
        "Solve timed practice MCQs to build exam stamina.",
        "Space out study blocks using 50/10 Pomodoro sessions."
      ]
    };
  }
}
