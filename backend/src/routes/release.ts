import { Router } from 'express';
import { recordRelease } from '../db/schema';
import type { ReleaseRecord } from '../types';

const router = Router();

// POST /api/release/record
router.post('/record', (req, res) => {
  try {
    const { anonId, clientDay, intensity, tags }: ReleaseRecord = req.body;

    // 验证必填字段
    if (!anonId || !clientDay || intensity === undefined || !tags) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // 验证日期格式
    if (!/^\d{4}-\d{2}-\d{2}$/.test(clientDay)) {
      return res.status(400).json({ error: 'Invalid clientDay format' });
    }

    // 验证强度范围
    if (typeof intensity !== 'number' || intensity < 0 || intensity > 10 || !Number.isInteger(intensity)) {
      return res.status(400).json({ error: 'Intensity must be an integer between 0 and 10' });
    }

    // 验证标签
    if (!Array.isArray(tags) || tags.length > 3) {
      return res.status(400).json({ error: 'Tags must be an array with at most 3 items' });
    }

    // 验证anonId格式
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(anonId)) {
      return res.status(400).json({ error: 'Invalid anonId format' });
    }

    // 注意：这里不记录/打印请求体中的文本字段（如果有）
    // 根据设计，请求体不应该包含文本字段

    // 记录释放事件（会去重）
    const success = recordRelease(anonId, clientDay, intensity, tags);
    
    // 即使已记录（重复提交），也返回成功
    res.json({ ok: true });
  } catch (error) {
    console.error('Error recording release:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

