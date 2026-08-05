import { pgTable, serial, text, integer, boolean, timestamp, json, varchar } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at').$default(() => new Date()).notNull(),
  updatedAt: timestamp('updated_at').$default(() => new Date()).notNull(),
});

export const userSettings = pgTable('user_settings', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull().unique(),
  studyHoursPerDay: integer('study_hours_per_day').default(4),
  preferredStudyTime: varchar('preferred_study_time', { length: 50 }).default('Morning'),
  learningStyle: varchar('learning_style', { length: 50 }).default('Visual'),
  notificationsEnabled: boolean('notifications_enabled').default(true),
  theme: varchar('theme', { length: 20 }).default('dark'),
  geminiApiKey: text('gemini_api_key'),
});

export const subjects = pgTable('subjects', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  color: varchar('color', { length: 50 }).default('#6366f1'),
  icon: varchar('icon', { length: 50 }).default('BookOpen'),
  priority: varchar('priority', { length: 20 }).default('Medium'),
  examDate: varchar('exam_date', { length: 50 }),
  createdAt: timestamp('created_at').$default(() => new Date()).notNull(),
});

export const topics = pgTable('topics', {
  id: serial('id').primaryKey(),
  subjectId: integer('subject_id').references(() => subjects.id, { onDelete: 'cascade' }).notNull(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  difficulty: varchar('difficulty', { length: 20 }).default('Medium'),
  estimatedHours: integer('estimated_hours').default(2),
  status: varchar('status', { length: 30 }).default('Not Started'),
  notes: text('notes'),
  createdAt: timestamp('created_at').$default(() => new Date()).notNull(),
});

export const studyPlans = pgTable('study_plans', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  targetExamDate: varchar('target_exam_date', { length: 50 }),
  dailyHours: integer('daily_hours').default(4),
  aiStrategySummary: text('ai_strategy_summary'),
  createdAt: timestamp('created_at').$default(() => new Date()).notNull(),
});

export const studySessions = pgTable('study_sessions', {
  id: serial('id').primaryKey(),
  studyPlanId: integer('study_plan_id').references(() => studyPlans.id, { onDelete: 'cascade' }),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  subjectId: integer('subject_id').references(() => subjects.id, { onDelete: 'cascade' }),
  topicId: integer('topic_id').references(() => topics.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  date: varchar('date', { length: 255 }).notNull(),
  startTime: varchar('start_time', { length: 50 }),
  endTime: varchar('end_time', { length: 50 }),
  durationMinutes: integer('duration_minutes').default(60),
  status: varchar('status', { length: 30 }).default('Pending'),
  notes: text('notes'),
  createdAt: timestamp('created_at').$default(() => new Date()).notNull(),
});

export const flashcards = pgTable('flashcards', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  subjectId: integer('subject_id').references(() => subjects.id, { onDelete: 'cascade' }),
  topicId: integer('topic_id').references(() => topics.id, { onDelete: 'cascade' }),
  front: text('front').notNull(),
  back: text('back').notNull(),
  mastered: boolean('mastered').default(false),
  createdAt: timestamp('created_at').$default(() => new Date()).notNull(),
});

export const quizzes = pgTable('quizzes', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  subjectId: integer('subject_id').references(() => subjects.id, { onDelete: 'cascade' }),
  topicId: integer('topic_id').references(() => topics.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  questions: json('questions').notNull(),
  createdAt: timestamp('created_at').$default(() => new Date()).notNull(),
});

export const quizAttempts = pgTable('quiz_attempts', {
  id: serial('id').primaryKey(),
  quizId: integer('quiz_id').references(() => quizzes.id, { onDelete: 'cascade' }).notNull(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  score: integer('score').notNull(),
  totalQuestions: integer('total_questions').notNull(),
  answers: json('answers').notNull(),
  completedAt: timestamp('completed_at').$default(() => new Date()).notNull(),
});

export const chatMessages = pgTable('chat_messages', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  subjectId: integer('subject_id').references(() => subjects.id, { onDelete: 'cascade' }),
  topicId: integer('topic_id').references(() => topics.id, { onDelete: 'cascade' }),
  sender: varchar('sender', { length: 20 }).notNull(),
  message: text('message').notNull(),
  createdAt: timestamp('created_at').$default(() => new Date()).notNull(),
});
