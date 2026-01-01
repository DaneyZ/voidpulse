// 后端类型定义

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

