// API 调用工具函数

import type { Poll, TodayPollsResponse, VoteRequest, VoteResult, ReleaseRecord, PollStats } from '../types';

// 支持生产环境使用环境变量配置API地址
// 开发环境: /api (通过vite proxy转发)
// 生产环境: 使用 VITE_API_URL 环境变量
const API_BASE = import.meta.env.VITE_API_URL 
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api';

/**
 * 获取今日投票问题
 */
export async function fetchTodayPolls(day: string): Promise<Poll[]> {
  const response = await fetch(`${API_BASE}/polls/today?day=${encodeURIComponent(day)}`);
  if (!response.ok) {
    throw new Error('Failed to fetch polls');
  }
  const data: TodayPollsResponse = await response.json();
  return data.polls;
}

/**
 * 提交投票
 */
export async function submitVote(vote: VoteRequest): Promise<VoteResult> {
  const response = await fetch(`${API_BASE}/polls/vote`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(vote),
  });
  if (!response.ok) {
    throw new Error('Failed to submit vote');
  }
  return response.json();
}

/**
 * 记录释放统计（可选）
 */
export async function recordRelease(record: ReleaseRecord): Promise<void> {
  try {
    await fetch(`${API_BASE}/release/record`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(record),
    });
  } catch (error) {
    // 静默失败，不影响用户体验
    console.error('Failed to record release:', error);
  }
}

/**
 * 获取所有投票统计
 */
export async function fetchStats(): Promise<PollStats[]> {
  const response = await fetch(`${API_BASE}/stats`);
  if (!response.ok) {
    throw new Error('Failed to fetch stats');
  }
  return response.json();
}

/**
 * 获取单个poll的统计结果（用于已投票用户查看结果）
 */
export async function fetchPollResult(pollId: string): Promise<VoteResult> {
  const response = await fetch(`${API_BASE}/polls/${pollId}/result`);
  if (!response.ok) {
    throw new Error('Failed to fetch poll result');
  }
  return response.json();
}

