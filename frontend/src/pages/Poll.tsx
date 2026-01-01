import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { fetchTodayPolls, submitVote, fetchPollResult } from '../utils/api';
import { getOrCreateAnonId, getTodayString, hasVotedToday, markVotedToday } from '../utils/storage';
import type { Poll, VoteResult } from '../types';

export default function Poll() {
  const navigate = useNavigate();
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, VoteResult>>({});
  const [submitting, setSubmitting] = useState<Record<string, boolean>>({});

  useEffect(() => {
    loadPolls();
  }, []);

  const loadPolls = async () => {
    try {
      const todayPolls = await fetchTodayPolls(getTodayString());
      setPolls(todayPolls);
      
      // 检查已投票的polls并加载结果
      const votedResults: Record<string, VoteResult> = {};
      for (const poll of todayPolls) {
        if (hasVotedToday(poll.pollId)) {
          try {
            // 如果已投票，获取实时结果
            const result = await fetchPollResult(poll.pollId);
            votedResults[poll.pollId] = result;
          } catch (error) {
            console.error(`Failed to load result for poll ${poll.pollId}:`, error);
          }
        }
      }
      if (Object.keys(votedResults).length > 0) {
        setResults(votedResults);
      }
    } catch (error) {
      console.error('Failed to load polls:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOptionSelect = (pollId: string, optionId: string) => {
    if (results[pollId] || submitting[pollId]) return;
    setSelectedOptions(prev => ({ ...prev, [pollId]: optionId }));
  };

  const handleSubmit = async (poll: Poll) => {
    const optionId = selectedOptions[poll.pollId];
    if (!optionId) return;

    if (hasVotedToday(poll.pollId)) {
      return;
    }

    setSubmitting(prev => ({ ...prev, [poll.pollId]: true }));

    try {
      const result = await submitVote({
        pollId: poll.pollId,
        optionId,
        anonId: getOrCreateAnonId(),
        clientDay: getTodayString(),
      });

      markVotedToday(poll.pollId);
      setResults(prev => ({ ...prev, [poll.pollId]: result }));
    } catch (error) {
      console.error('Failed to submit vote:', error);
      alert('投票失败，请重试');
    } finally {
      setSubmitting(prev => ({ ...prev, [poll.pollId]: false }));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  if (polls.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-gray-500 mb-4">今日暂无投票</p>
          <Link to="/" className="text-sm text-gray-500 hover:text-gray-700 underline">
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-light mb-6">共识投票</h1>
        <p className="text-sm text-gray-600 mb-6">只做统计，不做讨论。</p>

        <div className="space-y-6">
          {polls.map((poll) => {
            const result = results[poll.pollId];
            const hasVoted = hasVotedToday(poll.pollId);
            const isSubmittingPoll = submitting[poll.pollId];

            return (
              <div key={poll.pollId} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-medium mb-4">{poll.question}</h2>

                {result ? (
                  <div>
                    <div className="mb-4">
                      <div className="text-sm text-gray-600 mb-2">
                        总投票数: {result.totalVotes}
                      </div>
                      <div className="space-y-3">
                        {result.results.map((optionResult) => (
                          <div key={optionResult.optionId}>
                            <div className="flex justify-between text-sm mb-1">
                              <span>{optionResult.text}</span>
                              <span className="font-medium">{optionResult.percentage.toFixed(1)}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-black h-2 rounded-full transition-all"
                                style={{ width: `${optionResult.percentage}%` }}
                              />
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              {optionResult.count} 票
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : hasVoted ? (
                  <div>
                    <div className="text-sm text-gray-600 mb-4">
                      你已投票。点击下方按钮查看最新统计结果：
                    </div>
                    <button
                      onClick={async () => {
                        try {
                          const result = await fetchPollResult(poll.pollId);
                          setResults(prev => ({ ...prev, [poll.pollId]: result }));
                        } catch (error) {
                          console.error('Failed to refresh result:', error);
                          alert('加载结果失败');
                        }
                      }}
                      className="w-full bg-gray-100 text-black py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors border border-gray-300"
                    >
                      查看结果
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="space-y-2 mb-4">
                      {poll.options.map((option) => (
                        <button
                          key={option.optionId}
                          onClick={() => handleOptionSelect(poll.pollId, option.optionId)}
                          disabled={isSubmittingPoll}
                          className={`w-full text-left p-3 rounded-lg border transition-colors ${
                            selectedOptions[poll.pollId] === option.optionId
                              ? 'border-black bg-gray-50'
                              : 'border-gray-300 hover:border-gray-400'
                          } ${isSubmittingPoll ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          {option.text}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => handleSubmit(poll)}
                      disabled={!selectedOptions[poll.pollId] || isSubmittingPoll}
                      className="w-full bg-black text-white py-2 px-4 rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmittingPoll ? '提交中...' : '提交'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-6 text-center">
          <Link to="/" className="text-sm text-gray-500 hover:text-gray-700 underline">
            返回首页
          </Link>
        </div>
      </div>
    </div>
  );
}

