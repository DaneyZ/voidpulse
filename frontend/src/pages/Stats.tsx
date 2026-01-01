import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchStats } from '../utils/api';
import type { PollStats } from '../types';

export default function Stats() {
  const [stats, setStats] = useState<PollStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchStats();
      setStats(data);
    } catch (err) {
      setError('加载统计数据失败');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={loadStats}
            className="text-sm text-gray-500 hover:text-gray-700 underline"
          >
            重试
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-light mb-6">投票统计</h1>
        <p className="text-sm text-gray-600 mb-6">
          所有用户的投票聚合结果（包括今日和历史数据）
        </p>

        {stats.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
            <p className="text-gray-500">暂无投票数据</p>
          </div>
        ) : (
          <div className="space-y-6">
            {stats.map((pollStat) => (
              <div key={pollStat.pollId} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-medium mb-4">{pollStat.question}</h2>
                <div className="mb-4">
                  <div className="text-sm text-gray-600 mb-2">
                    总投票数: <strong>{pollStat.totalVotes}</strong>
                  </div>
                  {pollStat.uniqueUsers > 0 && (
                    <div className="text-sm text-gray-600">
                      参与用户数: <strong>{pollStat.uniqueUsers}</strong>
                    </div>
                  )}
                </div>
                <div className="space-y-3">
                  {pollStat.results.map((result) => (
                    <div key={result.optionId}>
                      <div className="flex justify-between text-sm mb-1">
                        <span>{result.text}</span>
                        <span className="font-medium">{result.percentage.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-black h-2 rounded-full transition-all"
                          style={{ width: `${result.percentage}%` }}
                        />
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {result.count} 票
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 text-center space-x-4">
          <button
            onClick={loadStats}
            className="text-sm text-gray-500 hover:text-gray-700 underline"
          >
            刷新
          </button>
          <Link to="/" className="text-sm text-gray-500 hover:text-gray-700 underline">
            返回首页
          </Link>
        </div>
      </div>
    </div>
  );
}

