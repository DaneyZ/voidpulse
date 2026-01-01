import { Link } from 'react-router-dom';

export default function Consensus() {
  // MVP版本：共识看板可以与投票页合并
  // 这里提供一个简单入口，实际功能在Poll页面展示
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <h1 className="text-2xl font-light mb-4">共识看板</h1>
        <p className="text-gray-600 mb-6">
          MVP版本中，投票结果在投票页直接展示。
        </p>
        <Link
          to="/poll"
          className="inline-block bg-black text-white py-3 px-6 rounded-lg hover:bg-gray-800 transition-colors"
        >
          去投票
        </Link>
        <div className="mt-4">
          <Link to="/" className="text-sm text-gray-500 hover:text-gray-700 underline">
            返回首页
          </Link>
        </div>
      </div>
    </div>
  );
}

