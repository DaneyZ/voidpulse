# 部署指南

## 本地测试多人投票

### 方法一：使用开发者工具（推荐）

1. 启动应用（前端 + 后端）
2. 访问 http://localhost:5173/dev-tools
3. 点击"重置身份"清除本地数据
4. 以新用户身份进行投票
5. 重复步骤3-4，模拟多个用户投票
6. 访问 http://localhost:5173/stats 查看聚合统计

### 方法二：使用不同浏览器/隐私模式

1. 在Chrome中正常使用（用户A）
2. 在Firefox或Chrome隐私模式中使用（用户B）
3. 每个浏览器都有独立的localStorage，可以模拟不同用户

### 方法三：手动清除localStorage

在浏览器控制台执行：
```javascript
localStorage.clear();
location.reload();
```

## 部署到云端供多人使用

### 选项1：使用 Vercel + Railway（推荐）

#### 后端部署（Railway）

1. 在 [Railway](https://railway.app/) 注册账号
2. 创建新项目，选择 "Deploy from GitHub repo"
3. 连接到你的 GitHub 仓库
4. 设置环境变量：
   - `PORT`: 3001（Railway会自动设置）
   - `NODE_ENV`: production
5. 修改 `backend/package.json` 添加启动脚本：
   ```json
   "scripts": {
     "start": "node dist/server.js",
     "build": "tsc"
   }
   ```
6. Railway会自动检测Node.js项目并部署

#### 前端部署（Vercel）

1. 在 [Vercel](https://vercel.com/) 注册账号
2. 导入 GitHub 仓库
3. 设置根目录为 `frontend`
4. 构建命令：`npm run build`
5. 输出目录：`dist`
6. 环境变量：
   - `VITE_API_URL`: 你的Railway后端URL（如 `https://your-app.railway.app`）
7. 修改 `frontend/src/utils/api.ts` 使用环境变量：
   ```typescript
   const API_BASE = import.meta.env.VITE_API_URL || '/api';
   ```

### 选项2：使用 Render

#### 后端部署

1. 在 [Render](https://render.com/) 注册账号
2. 创建新的 Web Service
3. 连接 GitHub 仓库
4. 设置：
   - Root Directory: `backend`
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
5. 环境变量：
   - `NODE_ENV`: production

#### 前端部署

1. 创建新的 Static Site
2. Root Directory: `frontend`
3. Build Command: `npm install && npm run build`
4. Publish Directory: `dist`

### 选项3：使用 Docker（自托管）

#### Dockerfile（后端）

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY backend/package*.json ./
RUN npm install
COPY backend/ .
RUN npm run build
EXPOSE 3001
CMD ["npm", "start"]
```

#### Dockerfile（前端）

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### docker-compose.yml

```yaml
version: '3.8'
services:
  backend:
    build:
      context: .
      dockerfile: backend/Dockerfile
    ports:
      - "3001:3001"
    volumes:
      - ./data:/app/data
    environment:
      - NODE_ENV=production
      - PORT=3001

  frontend:
    build:
      context: .
      dockerfile: frontend/Dockerfile
    ports:
      - "80:80"
    depends_on:
      - backend
```

部署：
```bash
docker-compose up -d
```

## 数据库注意事项

### SQLite（本地开发）

- 数据库文件位于 `backend/data/voidpulse.db`
- 适合单人开发和小规模使用

### PostgreSQL（生产环境推荐）

如果需要支持更多并发用户，可以迁移到PostgreSQL：

1. 安装 `pg` 和 `pg-pool`：
   ```bash
   cd backend
   npm install pg @types/pg
   ```

2. 修改 `backend/src/db/schema.ts` 使用PostgreSQL连接
3. 使用环境变量配置数据库连接字符串

## 环境变量配置

### 后端

```env
PORT=3001
NODE_ENV=production
DB_PATH=./data/voidpulse.db
# 或 PostgreSQL
DATABASE_URL=postgresql://user:password@host:5432/voidpulse
```

### 前端

```env
VITE_API_URL=https://your-backend-url.com
```

## 安全检查清单

- [ ] 生产环境使用HTTPS
- [ ] 配置CORS白名单（如果前端和后端不同域）
- [ ] 不在日志中打印敏感信息
- [ ] 设置适当的数据库备份策略
- [ ] 配置防火墙规则
- [ ] 使用环境变量管理敏感配置

## 域名配置

### 使用自定义域名

1. **后端**：在Railway/Render等平台配置自定义域名
2. **前端**：在Vercel配置自定义域名
3. 更新前端环境变量中的 `VITE_API_URL`

### CORS配置

在后端 `server.ts` 中：
```typescript
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
```

## 监控和日志

### 推荐工具

- **Sentry**: 错误追踪
- **LogTail / Papertrail**: 日志管理
- **UptimeRobot**: 服务监控

## 常见问题

### Q: 数据库文件在哪里？

A: SQLite数据库默认在 `backend/data/voidpulse.db`。部署时需要确保这个目录可写。

### Q: 如何备份数据？

A: 定期备份 `voidpulse.db` 文件，或使用数据库备份工具。

### Q: 多人使用时有性能问题怎么办？

A: 迁移到PostgreSQL，添加数据库索引，考虑使用Redis缓存热门查询。

### Q: 如何重置数据库？

A: 删除 `backend/data/voidpulse.db` 文件，重启后端服务器会自动重新创建。

## 测试部署

部署后，测试以下功能：

1. ✅ 前端可以访问
2. ✅ 后端API响应正常
3. ✅ 可以投票并查看结果
4. ✅ 多个用户（不同设备/IP）可以同时投票
5. ✅ 统计数据正确聚合
6. ✅ 隐私页面正常显示

