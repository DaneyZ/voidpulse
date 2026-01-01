import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'voidpulse.db');

// 确保数据目录存在
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

export const db = new Database(DB_PATH);

// 初始化数据库表
export function initDatabase() {
  // 投票问题表
  db.exec(`
    CREATE TABLE IF NOT EXISTS polls (
      pollId TEXT PRIMARY KEY,
      question TEXT NOT NULL,
      options TEXT NOT NULL,
      active INTEGER DEFAULT 1,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 投票记录表
  db.exec(`
    CREATE TABLE IF NOT EXISTS poll_votes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      anonId TEXT NOT NULL,
      pollId TEXT NOT NULL,
      optionId TEXT NOT NULL,
      clientDay TEXT NOT NULL,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(anonId, pollId, clientDay)
    )
  `);

  // 释放事件表
  db.exec(`
    CREATE TABLE IF NOT EXISTS release_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      anonId TEXT NOT NULL,
      clientDay TEXT NOT NULL,
      intensity INTEGER NOT NULL,
      tags TEXT NOT NULL,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(anonId, clientDay)
    )
  `);

  // 创建索引
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_poll_votes_day ON poll_votes(clientDay);
    CREATE INDEX IF NOT EXISTS idx_poll_votes_poll ON poll_votes(pollId);
    CREATE INDEX IF NOT EXISTS idx_release_events_day ON release_events(clientDay);
  `);

  // 插入种子数据（如果还没有）
  seedPolls();
}

// 种子数据：每日投票问题
function seedPolls() {
  const existingPolls = db.prepare('SELECT COUNT(*) as count FROM polls').get() as { count: number };
  
  if (existingPolls.count === 0) {
    const polls = [
      {
        pollId: 'poll-001',
        question: '今天你感到的主要情绪是什么？',
        options: [
          { optionId: 'opt-001-1', text: '焦虑' },
          { optionId: 'opt-001-2', text: '孤独' },
          { optionId: 'opt-001-3', text: '挫败' },
          { optionId: 'opt-001-4', text: '其他' },
        ],
      },
      {
        pollId: 'poll-002',
        question: '你通常在什么时候感到需要释放？',
        options: [
          { optionId: 'opt-002-1', text: '深夜' },
          { optionId: 'opt-002-2', text: '清晨' },
          { optionId: 'opt-002-3', text: '下午' },
          { optionId: 'opt-002-4', text: '随时' },
        ],
      },
    ];

    const insertPoll = db.prepare(`
      INSERT INTO polls (pollId, question, options)
      VALUES (?, ?, ?)
    `);

    for (const poll of polls) {
      insertPoll.run(poll.pollId, poll.question, JSON.stringify(poll.options));
    }
  }
}

// 获取今日投票问题
export function getTodayPolls(): Array<{ pollId: string; question: string; options: string }> {
  return db.prepare('SELECT pollId, question, options FROM polls WHERE active = 1').all() as Array<{
    pollId: string;
    question: string;
    options: string;
  }>;
}

// 记录投票
export function recordVote(anonId: string, pollId: string, optionId: string, clientDay: string): boolean {
  try {
    db.prepare(`
      INSERT INTO poll_votes (anonId, pollId, optionId, clientDay)
      VALUES (?, ?, ?, ?)
    `).run(anonId, pollId, optionId, clientDay);
    return true;
  } catch (error: any) {
    // 如果是唯一约束违反，说明已投票
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return false;
    }
    throw error;
  }
}

// 获取投票结果
export function getVoteResults(pollId: string): Array<{ optionId: string; count: number }> {
  return db.prepare(`
    SELECT optionId, COUNT(*) as count
    FROM poll_votes
    WHERE pollId = ?
    GROUP BY optionId
  `).all(pollId) as Array<{ optionId: string; count: number }>;
}

// 获取投票总数
export function getVoteTotal(pollId: string): number {
  const result = db.prepare(`
    SELECT COUNT(*) as total
    FROM poll_votes
    WHERE pollId = ?
  `).get(pollId) as { total: number };
  return result.total;
}

// 记录释放事件
export function recordRelease(anonId: string, clientDay: string, intensity: number, tags: string[]): boolean {
  try {
    db.prepare(`
      INSERT INTO release_events (anonId, clientDay, intensity, tags)
      VALUES (?, ?, ?, ?)
    `).run(anonId, clientDay, intensity, JSON.stringify(tags));
    return true;
  } catch (error: any) {
    // 如果是唯一约束违反，说明今天已记录
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return false;
    }
    throw error;
  }
}

// 获取所有poll的统计数据
export function getAllPollStats(): Array<{
  pollId: string;
  question: string;
  options: string;
  totalVotes: number;
  uniqueUsers: number;
}> {
  return db.prepare(`
    SELECT 
      p.pollId,
      p.question,
      p.options,
      COUNT(DISTINCT pv.id) as totalVotes,
      COUNT(DISTINCT pv.anonId) as uniqueUsers
    FROM polls p
    LEFT JOIN poll_votes pv ON p.pollId = pv.pollId
    WHERE p.active = 1
    GROUP BY p.pollId
    ORDER BY p.createdAt DESC
  `).all() as Array<{
    pollId: string;
    question: string;
    options: string;
    totalVotes: number;
    uniqueUsers: number;
  }>;
}

// 获取单个poll的结果（用于已投票用户查看）
export function getPollResultForView(pollId: string): { question: string; options: string } | null {
  const result = db.prepare(`
    SELECT question, options
    FROM polls
    WHERE pollId = ? AND active = 1
  `).get(pollId) as { question: string; options: string } | undefined;
  
  return result || null;
}

