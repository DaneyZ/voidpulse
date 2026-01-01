import { Link } from 'react-router-dom';
import { hasReleasedToday, hasVotedAnyPollToday } from '../utils/storage';

export default function Home() {
  const released = hasReleasedToday();
  const voted = hasVotedAnyPollToday();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <div className="max-w-md w-full">
        <h1 className="text-3xl font-light mb-8 text-center">VoidPulse</h1>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-sm font-medium text-gray-700 mb-4">今日状态</h2>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">释放</span>
              <span className={released ? 'text-green-600' : 'text-gray-400'}>
                {released ? '已完成' : '未完成'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">投票</span>
              <span className={voted ? 'text-green-600' : 'text-gray-400'}>
                {voted ? '已完成' : '未完成'}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-3 mb-6">
          <Link
            to="/release"
            className="block w-full bg-black text-white text-center py-3 px-4 rounded-lg hover:bg-gray-800 transition-colors"
          >
            {released ? '今日已完成释放' : '开始释放'}
          </Link>
          
          <Link
            to="/poll"
            className="block w-full bg-gray-100 text-black text-center py-3 px-4 rounded-lg hover:bg-gray-200 transition-colors border border-gray-300"
          >
            {voted ? '查看共识' : '去投票'}
          </Link>
        </div>

        <div className="text-center space-y-2">
          <div>
            <Link
              to="/privacy"
              className="text-xs text-gray-500 hover:text-gray-700 underline"
            >
              隐私与数据流
            </Link>
          </div>
          <div>
            <Link
              to="/stats"
              className="text-xs text-gray-500 hover:text-gray-700 underline"
            >
              查看统计
            </Link>
            {' | '}
            <Link
              to="/dev-tools"
              className="text-xs text-gray-500 hover:text-gray-700 underline"
            >
              开发者工具
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

