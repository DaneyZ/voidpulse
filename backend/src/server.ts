import express from 'express';
import cors from 'cors';
import { initDatabase } from './db/schema';
import pollsRouter from './routes/polls';
import releaseRouter from './routes/release';
import statsRouter from './routes/stats';

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
// CORS配置：生产环境允许前端域名，开发环境允许所有源
const allowedOrigins = process.env.FRONTEND_URL 
  ? process.env.FRONTEND_URL.split(',').map(url => url.trim())
  : ['http://localhost:5173'];

app.use(cors({
  origin: (origin, callback) => {
    // 允许无origin的请求（如移动应用、Postman等）
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin) || process.env.NODE_ENV === 'development') {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));
app.use(express.json());

// 初始化数据库
initDatabase();

// API 路由
app.use('/api/polls', pollsRouter);
app.use('/api/release', releaseRouter);
app.use('/api/stats', statsRouter);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// 错误处理
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

