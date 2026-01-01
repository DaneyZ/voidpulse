import { Router } from 'express';
import { getAllPollStats, getVoteResults, getVoteTotal } from '../db/schema';
import type { PollStats, Poll } from '../types';

const router = Router();

// GET /api/stats - 获取所有投票统计
router.get('/', (req, res) => {
  try {
    const pollStats = getAllPollStats();
    
    const stats: PollStats[] = pollStats.map((stat) => {
      const options = JSON.parse(stat.options) as Poll['options'];
      const optionMap = new Map(options.map((opt) => [opt.optionId, opt.text]));
      
      // 获取每个选项的投票数
      const results = getVoteResults(stat.pollId);
      const total = stat.totalVotes || getVoteTotal(stat.pollId);
      
      return {
        pollId: stat.pollId,
        question: stat.question,
        totalVotes: total,
        uniqueUsers: stat.uniqueUsers || 0,
        results: results.map((r) => ({
          optionId: r.optionId,
          text: optionMap.get(r.optionId) || 'Unknown',
          count: r.count,
          percentage: total > 0 ? (r.count / total) * 100 : 0,
        })),
      };
    });

    res.json(stats);
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

