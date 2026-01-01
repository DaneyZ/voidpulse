import { Router } from 'express';
import { getTodayPolls, recordVote, getVoteResults, getVoteTotal, getPollResultForView } from '../db/schema';
import type { Poll, VoteRequest, VoteResult } from '../types';

const router = Router();

// GET /api/polls/today?day=YYYY-MM-DD
router.get('/today', (req, res) => {
  try {
    const day = req.query.day as string;
    
    // 验证日期格式（简单验证）
    if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) {
      return res.status(400).json({ error: 'Invalid day format. Use YYYY-MM-DD' });
    }

    const pollRows = getTodayPolls();
    
    const polls: Poll[] = pollRows.map((row) => {
      const options = JSON.parse(row.options) as Poll['options'];
      return {
        pollId: row.pollId,
        question: row.question,
        options,
      };
    });

    res.json({ polls });
  } catch (error) {
    console.error('Error fetching polls:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/polls/vote
router.post('/vote', (req, res) => {
  try {
    const { pollId, optionId, anonId, clientDay }: VoteRequest = req.body;

    // 验证必填字段
    if (!pollId || !optionId || !anonId || !clientDay) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // 验证日期格式
    if (!/^\d{4}-\d{2}-\d{2}$/.test(clientDay)) {
      return res.status(400).json({ error: 'Invalid clientDay format' });
    }

    // 验证anonId格式（UUID）
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(anonId)) {
      return res.status(400).json({ error: 'Invalid anonId format' });
    }

    // 尝试记录投票（会去重）
    const success = recordVote(anonId, pollId, optionId, clientDay);
    
    if (!success) {
      return res.status(409).json({ error: 'Already voted for this poll today' });
    }

    // 获取投票结果
    const results = getVoteResults(pollId);
    const total = getVoteTotal(pollId);

    // 获取问题文本
    const pollRows = getTodayPolls();
    const pollRow = pollRows.find((p) => p.pollId === pollId);
    if (!pollRow) {
      return res.status(404).json({ error: 'Poll not found' });
    }

    const options = JSON.parse(pollRow.options) as Poll['options'];
    const optionMap = new Map(options.map((opt) => [opt.optionId, opt.text]));

    const voteResult: VoteResult = {
      pollId,
      question: pollRow.question,
      totalVotes: total,
      results: results.map((r) => ({
        optionId: r.optionId,
        text: optionMap.get(r.optionId) || 'Unknown',
        count: r.count,
        percentage: total > 0 ? (r.count / total) * 100 : 0,
      })),
    };

    res.json(voteResult);
  } catch (error) {
    console.error('Error processing vote:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/polls/:pollId/result - 获取单个poll的结果（用于已投票用户查看）
router.get('/:pollId/result', (req, res) => {
  try {
    const { pollId } = req.params;

    const pollData = getPollResultForView(pollId);
    if (!pollData) {
      return res.status(404).json({ error: 'Poll not found' });
    }

    // 获取投票结果
    const results = getVoteResults(pollId);
    const total = getVoteTotal(pollId);

    const options = JSON.parse(pollData.options) as Poll['options'];
    const optionMap = new Map(options.map((opt) => [opt.optionId, opt.text]));

    const voteResult: VoteResult = {
      pollId,
      question: pollData.question,
      totalVotes: total,
      results: results.map((r) => ({
        optionId: r.optionId,
        text: optionMap.get(r.optionId) || 'Unknown',
        count: r.count,
        percentage: total > 0 ? (r.count / total) * 100 : 0,
      })),
    };

    res.json(voteResult);
  } catch (error) {
    console.error('Error fetching poll result:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

