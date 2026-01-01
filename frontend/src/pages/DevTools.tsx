import { useState } from 'react';
import { Link } from 'react-router-dom';
import { clearLocalStorage, getOrCreateAnonId } from '../utils/storage';

export default function DevTools() {
  const [anonId, setAnonId] = useState(getOrCreateAnonId());
  const [showConfirm, setShowConfirm] = useState(false);

  const handleResetIdentity = () => {
    if (showConfirm) {
      clearLocalStorage();
      setAnonId(getOrCreateAnonId());
      setShowConfirm(false);
      alert('身份已重置，你现在是一个新用户');
    } else {
      setShowConfirm(true);
    }
  };

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-light mb-6">开发者工具</h1>
        
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-yellow-800">
            ⚠️ 这些工具仅用于本地开发和测试。重置身份可以让你模拟不同的用户进行多次投票测试。
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-medium mb-4">当前身份信息</h2>
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-gray-600">匿名ID: </span>
              <code className="bg-gray-100 px-2 py-1 rounded text-xs">{anonId}</code>
            </div>
            <div className="text-xs text-gray-500 mt-4">
              <p>提示：清除 localStorage 后，系统会为你生成新的匿名ID，你可以作为"新用户"进行投票。</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-medium mb-4">重置身份</h2>
          <p className="text-sm text-gray-600 mb-4">
            清除所有本地存储数据（匿名ID、释放记录、投票记录），让你可以以新用户身份测试。
          </p>
          {!showConfirm ? (
            <button
              onClick={handleResetIdentity}
              className="bg-yellow-500 text-white py-2 px-4 rounded-lg hover:bg-yellow-600 transition-colors"
            >
              重置身份
            </button>
          ) : (
            <div>
              <p className="text-sm text-red-600 mb-4">确定要重置吗？这将清除所有本地数据。</p>
              <div className="flex gap-2">
                <button
                  onClick={handleResetIdentity}
                  className="bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition-colors"
                >
                  确认重置
                </button>
                <button
                  onClick={() => setShowConfirm(false)}
                  className="bg-gray-200 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  取消
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-medium mb-4">测试建议</h2>
          <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
            <li>正常投票一次，查看结果</li>
            <li>点击"重置身份"清除本地数据</li>
            <li>再次访问投票页，以新用户身份投票</li>
            <li>重复步骤2-3，可以模拟多个用户投票</li>
            <li>每次投票后，结果会显示所有用户（包括之前的）的投票聚合</li>
          </ol>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-medium mb-4">查看统计数据</h2>
          <p className="text-sm text-gray-600 mb-4">
            访问统计页面查看数据库中的聚合数据（包括所有用户的投票）。
          </p>
          <Link
            to="/stats"
            className="inline-block bg-black text-white py-2 px-4 rounded-lg hover:bg-gray-800 transition-colors"
          >
            查看统计
          </Link>
        </div>

        <div className="text-center">
          <Link to="/" className="text-sm text-gray-500 hover:text-gray-700 underline">
            返回首页
          </Link>
        </div>
      </div>
    </div>
  );
}

