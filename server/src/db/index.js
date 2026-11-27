import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import initSqlJs from 'sql.js';
import { drizzle as drizzleSqlJs } from 'drizzle-orm/sql-js';
import fs from 'fs';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import * as schema from './schema.js';

dotenv.config();

let db;
let pool;
let isPostgres = false;

const pgConnectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/ai_study_planner';

// Raw SQL initialization for PostgreSQL tables
const createPgTablesQuery = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS user_settings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  study_hours_per_day INTEGER DEFAULT 4,
  preferred_study_time VARCHAR(50) DEFAULT 'Morning',
  learning_style VARCHAR(50) DEFAULT 'Visual',
  notifications_enabled BOOLEAN DEFAULT TRUE,
  theme VARCHAR(20) DEFAULT 'dark',
  gemini_api_key TEXT
);

CREATE TABLE IF NOT EXISTS subjects (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  color VARCHAR(50) DEFAULT '#6366f1',
  icon VARCHAR(50) DEFAULT 'BookOpen',
  priority VARCHAR(20) DEFAULT 'Medium',
  exam_date VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS topics (
  id SERIAL PRIMARY KEY,
  subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  difficulty VARCHAR(20) DEFAULT 'Medium',
  estimated_hours INTEGER DEFAULT 2,
  status VARCHAR(30) DEFAULT 'Not Started',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS study_plans (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  target_exam_date VARCHAR(50),
  daily_hours INTEGER DEFAULT 4,
  ai_strategy_summary TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS study_sessions (
  id SERIAL PRIMARY KEY,
  study_plan_id INTEGER REFERENCES study_plans(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject_id INTEGER REFERENCES subjects(id) ON DELETE CASCADE,
  topic_id INTEGER REFERENCES topics(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  date VARCHAR(255) NOT NULL,
  start_time VARCHAR(50),
  end_time VARCHAR(50),
  duration_minutes INTEGER DEFAULT 60,
  status VARCHAR(30) DEFAULT 'Pending',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS flashcards (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject_id INTEGER REFERENCES subjects(id) ON DELETE CASCADE,
  topic_id INTEGER REFERENCES topics(id) ON DELETE CASCADE,
  front TEXT NOT NULL,
  back TEXT NOT NULL,
  mastered BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS quizzes (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject_id INTEGER REFERENCES subjects(id) ON DELETE CASCADE,
  topic_id INTEGER REFERENCES topics(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  questions JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id SERIAL PRIMARY KEY,
  quiz_id INTEGER NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  score INTEGER NOT NULL,
  total_questions INTEGER NOT NULL,
  answers JSONB NOT NULL,
  completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject_id INTEGER REFERENCES subjects(id) ON DELETE CASCADE,
  topic_id INTEGER REFERENCES topics(id) ON DELETE CASCADE,
  sender VARCHAR(20) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`;

export async function initDb() {
  // 1. Try PostgreSQL if DATABASE_URL or Postgres is accessible
  try {
    const isProduction = process.env.NODE_ENV === 'production' || pgConnectionString.includes('sslmode=require');
    pool = new pg.Pool({
      connectionString: pgConnectionString,
      connectionTimeoutMillis: 2000,
      ssl: isProduction ? { rejectUnauthorized: false } : false
    });

    const client = await pool.connect();
    console.log('✅ Connected to PostgreSQL database');
    await client.query(createPgTablesQuery);
    client.release();
    db = drizzle(pool, { schema });
    isPostgres = true;
    await seedInitialData(db, true);
    return { db, isPostgres: true };
  } catch (err) {
    console.warn(`⚠️ PostgreSQL unavailable (${err.message}). Using SQLite local database for instant, zero-setup execution.`);
    
    // 2. Seamless pure-JS SQLite fallback (zero native C++ build dependencies)
    const SQL = await initSqlJs();
    const dbPath = './ai_study_planner.db';
    const fileBuffer = fs.existsSync(dbPath) ? fs.readFileSync(dbPath) : null;
    const sqldb = fileBuffer ? new SQL.Database(fileBuffer) : new SQL.Database();

    sqldb.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        avatar_url TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS user_settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER UNIQUE NOT NULL,
        study_hours_per_day INTEGER DEFAULT 4,
        preferred_study_time TEXT DEFAULT 'Morning',
        learning_style TEXT DEFAULT 'Visual',
        notifications_enabled BOOLEAN DEFAULT 1,
        theme TEXT DEFAULT 'dark',
        gemini_api_key TEXT
      );
      CREATE TABLE IF NOT EXISTS subjects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        color TEXT DEFAULT '#6366f1',
        icon TEXT DEFAULT 'BookOpen',
        priority TEXT DEFAULT 'Medium',
        exam_date TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS topics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        subject_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        difficulty TEXT DEFAULT 'Medium',
        estimated_hours INTEGER DEFAULT 2,
        status TEXT DEFAULT 'Not Started',
        notes TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS study_plans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        target_exam_date TEXT,
        daily_hours INTEGER DEFAULT 4,
        ai_strategy_summary TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS study_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        study_plan_id INTEGER,
        user_id INTEGER NOT NULL,
        subject_id INTEGER,
        topic_id INTEGER,
        title TEXT NOT NULL,
        date TEXT NOT NULL,
        start_time TEXT,
        end_time TEXT,
        duration_minutes INTEGER DEFAULT 60,
        status TEXT DEFAULT 'Pending',
        notes TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS flashcards (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        subject_id INTEGER,
        topic_id INTEGER,
        front TEXT NOT NULL,
        back TEXT NOT NULL,
        mastered BOOLEAN DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS quizzes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        subject_id INTEGER,
        topic_id INTEGER,
        title TEXT NOT NULL,
        questions TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS quiz_attempts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        quiz_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        score INTEGER NOT NULL,
        total_questions INTEGER NOT NULL,
        answers TEXT NOT NULL,
        completed_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS chat_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        subject_id INTEGER,
        topic_id INTEGER,
        sender TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    db = drizzleSqlJs(sqldb, { schema });
    isPostgres = false;
    await seedInitialData(db, false, sqldb);
    fs.writeFileSync(dbPath, Buffer.from(sqldb.export()));

    // Periodically persist SQLite changes to disk
    setInterval(() => {
      try {
        fs.writeFileSync(dbPath, Buffer.from(sqldb.export()));
      } catch (_) {}
    }, 10000).unref();

    console.log('✅ SQLite (sql.js) database initialized and ready.');
    return { db, isPostgres: false, sqldb };
  }
}

export function getDb() {
  if (!db) {
    throw new Error('Database not initialized. Call initDb() first.');
  }
  return { db, pool, isPostgres };
}

async function seedInitialData(database, isPg, sqliteInstance) {
  try {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('password123', salt);

    if (!isPg && sqliteInstance) {
      const userCount = sqliteInstance.exec('SELECT COUNT(*) FROM users')[0]?.values?.[0]?.[0] || 0;
      if (userCount > 0) return;

      sqliteInstance.run(
        `INSERT OR IGNORE INTO users (id, name, email, password_hash, avatar_url)
         VALUES (1, 'Demo Student', 'student@studymind.ai', ?, 'https://api.dicebear.com/7.x/avataaars/svg?seed=DemoStudent')`,
        [passwordHash]
      );

      sqliteInstance.run(
        `INSERT OR IGNORE INTO user_settings (user_id, study_hours_per_day, preferred_study_time, learning_style, theme)
         VALUES (1, 4, 'Morning', 'Visual', 'dark')`
      );

      sqliteInstance.run(
        `INSERT OR IGNORE INTO subjects (id, user_id, name, color, icon, priority, exam_date)
         VALUES 
           (1, 1, 'Advanced Mathematics', '#6366f1', 'BookOpen', 'High', '2026-12-15'),
           (2, 1, 'Computer Architecture & OS', '#10b981', 'Cpu', 'High', '2026-12-20'),
           (3, 1, 'Artificial Intelligence & ML', '#f59e0b', 'Bot', 'Medium', '2026-12-24')`
      );

      sqliteInstance.run(
        `INSERT OR IGNORE INTO topics (subject_id, user_id, title, difficulty, estimated_hours, status)
         VALUES 
           (1, 1, 'Multivariable Calculus & Partial Derivatives', 'Hard', 4, 'Mastered'),
           (1, 1, 'Differential Equations & Laplacians', 'Medium', 3, 'In Progress'),
           (2, 1, 'Process Synchronization & Mutex Locking', 'Hard', 4, 'Mastered'),
           (3, 1, 'Neural Networks & Deep Learning', 'Hard', 5, 'In Progress')`
      );

      sqliteInstance.run(
        `INSERT OR IGNORE INTO study_plans (id, user_id, title, target_exam_date, daily_hours, ai_strategy_summary)
         VALUES (1, 1, 'Semester Mastery Strategy', '2026-12-20', 4, 'Focused high-retention schedule prioritizing complex Operating Systems and Multivariable Calculus concepts with active recall intervals.')`
      );

      const todayStr = new Date().toISOString().split('T')[0];
      sqliteInstance.run(
        `INSERT OR IGNORE INTO study_sessions (study_plan_id, user_id, subject_id, title, date, start_time, end_time, duration_minutes, status, notes)
         VALUES 
           (1, 1, 1, 'Multivariable Calculus Problem Set Review', ?, '09:00', '10:30', 90, 'Completed', 'Reviewed gradient vectors and Lagrange multipliers.'),
           (1, 1, 2, 'Operating Systems Mutex Lock Implementation', ?, '14:00', '15:30', 90, 'Pending', 'Practice semaphore and deadlock avoidance scenarios.')`,
        [todayStr, todayStr]
      );

      console.log('✅ Demo data seeded successfully for student@studymind.ai');
      return;
    }

    const existingUsers = await database.select().from(schema.users);
    if (existingUsers && existingUsers.length > 0) return;

    const now = new Date();
    const insertedUser = await database.insert(schema.users).values({
      name: 'Demo Student',
      email: 'student@studymind.ai',
      passwordHash,
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=DemoStudent',
      createdAt: now,
      updatedAt: now
    }).returning();

    const userId = insertedUser[0].id;

    await database.insert(schema.userSettings).values({
      userId,
      studyHoursPerDay: 4,
      preferredStudyTime: 'Morning',
      learningStyle: 'Visual',
      theme: 'dark'
    });

    const sub1 = await database.insert(schema.subjects).values({
      userId,
      name: 'Advanced Mathematics',
      color: '#6366f1',
      icon: 'BookOpen',
      priority: 'High',
      examDate: '2026-12-15'
    }).returning();

    const sub2 = await database.insert(schema.subjects).values({
      userId,
      name: 'Computer Architecture & OS',
      color: '#10b981',
      icon: 'Cpu',
      priority: 'High',
      examDate: '2026-12-20'
    }).returning();

    const sub3 = await database.insert(schema.subjects).values({
      userId,
      name: 'Artificial Intelligence & ML',
      color: '#f59e0b',
      icon: 'Bot',
      priority: 'Medium',
      examDate: '2026-12-24'
    }).returning();

    await database.insert(schema.topics).values({
      subjectId: sub1[0].id,
      userId,
      title: 'Multivariable Calculus & Partial Derivatives',
      difficulty: 'Hard',
      estimatedHours: 4,
      status: 'Mastered'
    });

    await database.insert(schema.topics).values({
      subjectId: sub1[0].id,
      userId,
      title: 'Differential Equations & Laplacians',
      difficulty: 'Medium',
      estimatedHours: 3,
      status: 'In Progress'
    });

    await database.insert(schema.topics).values({
      subjectId: sub2[0].id,
      userId,
      title: 'Process Synchronization & Mutex Locking',
      difficulty: 'Hard',
      estimatedHours: 4,
      status: 'Mastered'
    });

    await database.insert(schema.topics).values({
      subjectId: sub3[0].id,
      userId,
      title: 'Neural Networks & Deep Learning',
      difficulty: 'Hard',
      estimatedHours: 5,
      status: 'In Progress'
    });

    const plan = await database.insert(schema.studyPlans).values({
      userId,
      title: 'Semester Mastery Strategy',
      targetExamDate: '2026-12-20',
      dailyHours: 4,
      aiStrategySummary: 'Focused high-retention schedule prioritizing complex Operating Systems and Multivariable Calculus concepts with active recall intervals.'
    }).returning();

    const todayStr = new Date().toISOString().split('T')[0];
    await database.insert(schema.studySessions).values({
      studyPlanId: plan[0].id,
      userId,
      subjectId: sub1[0].id,
      title: 'Multivariable Calculus Problem Set Review',
      date: todayStr,
      startTime: '09:00',
      endTime: '10:30',
      durationMinutes: 90,
      status: 'Completed',
      notes: 'Reviewed gradient vectors and Lagrange multipliers.'
    });

    await database.insert(schema.studySessions).values({
      studyPlanId: plan[0].id,
      userId,
      subjectId: sub2[0].id,
      title: 'Operating Systems Mutex Lock Implementation',
      date: todayStr,
      startTime: '14:00',
      endTime: '15:30',
      durationMinutes: 90,
      status: 'Pending',
      notes: 'Practice semaphore and deadlock avoidance scenarios.'
    });

    console.log('✅ Demo data seeded successfully for student@studymind.ai');
  } catch (seedErr) {
    console.warn('Note on initial seeding:', seedErr.message);
  }
}
