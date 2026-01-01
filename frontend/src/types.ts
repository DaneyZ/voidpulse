// 前端类型定义（从shared/types复制，确保类型一致性）

export interface Poll {
  pollId: string;
  question: string;
  options: PollOption[];
}

export interface PollOption {
  optionId: string;
  text: string;
}

export interface VoteRequest {
  pollId: string;
  optionId: string;
  anonId: string;
  clientDay: string;
}

export interface VoteResult {
  pollId: string;
  question: string;
  totalVotes: number;
  results: OptionResult[];
}

export interface OptionResult {
  optionId: string;
  text: string;
  count: number;
  percentage: number;
}

export interface ReleaseRecord {
  anonId: string;
  clientDay: string;
  intensity: number;
  tags: string[];
}

export interface TodayPollsResponse {
  polls: Poll[];
}

export interface PollStats {
  pollId: string;
  question: string;
  totalVotes: number;
  uniqueUsers?: number;
  results: OptionResult[];
}

export type EmotionTag = 
  | 'anxiety'
  | 'loneliness'
  | 'frustration'
  | 'shame'
  | 'anger'
  | 'sadness'
  | 'guilt'
  | 'helplessness'
  | 'other';

export const EMOTION_TAGS: { value: EmotionTag; label: string }[] = [
  { value: 'anxiety', label: '焦虑' },
  { value: 'loneliness', label: '孤独' },
  { value: 'frustration', label: '挫败' },
  { value: 'shame', label: '羞耻' },
  { value: 'anger', label: '愤怒' },
  { value: 'sadness', label: '悲伤' },
  { value: 'guilt', label: '内疚' },
  { value: 'helplessness', label: '无助' },
  { value: 'other', label: '其他' },
];

