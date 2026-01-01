import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function ReleaseConfirm() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const duration = 3000; // 3秒
    const interval = 50;
    const increment = (100 / duration) * interval;

    const timer = setInterval(() => {
      setProgress(prev => {
        const next = prev + increment;
        if (next >= 100) {
          clearInterval(timer);
          return 100;
        }
        return next;
      });
    }, interval);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
          <div className="mb-6">
            <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
              <div
                className="bg-black h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <h2 className="text-2xl font-light mb-4">已释放</h2>
          <p className="text-gray-600 mb-8">今天你不需要再忍。</p>

          <div className="space-y-3">
            <Link
              to="/poll"
              className="block w-full bg-black text-white text-center py-3 px-4 rounded-lg hover:bg-gray-800 transition-colors"
            >
              去投票
            </Link>
            
            <button
              onClick={() => navigate('/')}
              className="block w-full bg-gray-100 text-black text-center py-3 px-4 rounded-lg hover:bg-gray-200 transition-colors border border-gray-300"
            >
              返回首页
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

