// 本地存储工具函数

const ANON_ID_KEY = 'anonId';
const LAST_RELEASE_DATE_KEY = 'lastReleaseDate';
const VOTED_POLLS_KEY = 'votedPolls';

/**
 * 生成或获取匿名ID
 */
export function getOrCreateAnonId(): string {
  let anonId = localStorage.getItem(ANON_ID_KEY);
  if (!anonId) {
    anonId = generateUUID();
    localStorage.setItem(ANON_ID_KEY, anonId);
  }
  return anonId;
}

/**
 * 生成UUID v4
 */
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * 获取今天的日期字符串 (YYYY-MM-DD)
 */
export function getTodayString(): string {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}

/**
 * 检查今天是否已释放
 */
export function hasReleasedToday(): boolean {
  const lastDate = localStorage.getItem(LAST_RELEASE_DATE_KEY);
  return lastDate === getTodayString();
}

/**
 * 标记今天已释放
 */
export function markReleasedToday(): void {
  localStorage.setItem(LAST_RELEASE_DATE_KEY, getTodayString());
}

/**
 * 检查今天是否已投票某个poll
 */
export function hasVotedToday(pollId: string): boolean {
  const votedPolls = getVotedPolls();
  const today = getTodayString();
  return votedPolls[today]?.[pollId] === true;
}

/**
 * 标记今天已投票某个poll
 */
export function markVotedToday(pollId: string): void {
  const votedPolls = getVotedPolls();
  const today = getTodayString();
  if (!votedPolls[today]) {
    votedPolls[today] = {};
  }
  votedPolls[today][pollId] = true;
  localStorage.setItem(VOTED_POLLS_KEY, JSON.stringify(votedPolls));
}

/**
 * 获取所有已投票记录
 */
function getVotedPolls(): Record<string, Record<string, boolean>> {
  const stored = localStorage.getItem(VOTED_POLLS_KEY);
  if (!stored) return {};
  try {
    return JSON.parse(stored);
  } catch {
    return {};
  }
}

/**
 * 检查今天是否有已投票的poll
 */
export function hasVotedAnyPollToday(): boolean {
  const votedPolls = getVotedPolls();
  const today = getTodayString();
  const todayVotes = votedPolls[today];
  return todayVotes ? Object.keys(todayVotes).length > 0 : false;
}

/**
 * 清除所有本地存储数据（用于重置身份）
 */
export function clearLocalStorage(): void {
  localStorage.removeItem(ANON_ID_KEY);
  localStorage.removeItem(LAST_RELEASE_DATE_KEY);
  localStorage.removeItem(VOTED_POLLS_KEY);
}

