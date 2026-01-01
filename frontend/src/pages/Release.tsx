import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { hasReleasedToday, markReleasedToday, getOrCreateAnonId, getTodayString } from '../utils/storage';
import { recordRelease } from '../utils/api';
import { EMOTION_TAGS, type EmotionTag } from '../types';

export default function Release() {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [intensity, setIntensity] = useState(5);
  const [selectedTags, setSelectedTags] = useState<EmotionTag[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (hasReleasedToday()) {
      navigate('/released');
    }
  }, [navigate]);

  const handleTagToggle = (tag: EmotionTag) => {
    setSelectedTags(prev => {
      if (prev.includes(tag)) {
        return prev.filter(t => t !== tag);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, tag];
    });
  };

  const handleSubmit = async () => {
    if (text.trim().length === 0) {
      return;
    }

    setIsSubmitting(true);

    // 记录统计（可选，静默失败）
    const anonId = getOrCreateAnonId();
    const clientDay = getTodayString();
    await recordRelease({
      anonId,
      clientDay,
      intensity,
      tags: selectedTags,
    });

    // 标记已释放
    markReleasedToday();

    // 立即销毁文本（清空state和输入框）
    setText('');
    setIntensity(5);
    setSelectedTags([]);

    // 跳转到确认页
    navigate('/released');
  };

  const charCount = text.length;
  const maxChars = 500;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <div className="max-w-2xl w-full">
        <h1 className="text-2xl font-light mb-6">释放</h1>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-4">
          <p className="text-sm text-gray-600 mb-4">
            这里不评判，也不分析。你写下的文字不会离开你的设备。
          </p>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, maxChars))}
            placeholder="写下你想释放的..."
            className="w-full h-64 p-4 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-gray-400 mb-4"
            disabled={isSubmitting}
          />

          <div className="flex justify-between items-center mb-6 text-sm text-gray-500">
            <span>{charCount} / {maxChars}</span>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              强度: {intensity}
            </label>
            <input
              type="range"
              min="0"
              max="10"
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="w-full"
              disabled={isSubmitting}
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              标签（最多3个）:
            </label>
            <div className="flex flex-wrap gap-2">
              {EMOTION_TAGS.map((tag) => {
                const isSelected = selectedTags.includes(tag.value);
                return (
                  <button
                    key={tag.value}
                    onClick={() => handleTagToggle(tag.value)}
                    disabled={!isSelected && selectedTags.length >= 3 || isSubmitting}
                    className={`px-3 py-1 text-sm rounded-full border transition-colors ${
                      isSelected
                        ? 'bg-black text-white border-black'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
                    } ${
                      !isSelected && selectedTags.length >= 3
                        ? 'opacity-50 cursor-not-allowed'
                        : ''
                    }`}
                  >
                    {tag.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={text.trim().length === 0 || isSubmitting}
            className="w-full bg-black text-white py-3 px-4 rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? '释放中...' : '释放'}
          </button>
        </div>

        <Link
          to="/"
          className="text-sm text-gray-500 hover:text-gray-700 underline"
        >
          返回首页
        </Link>
      </div>
    </div>
  );
}

