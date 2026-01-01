# VoidPulse - 离线优先的匿名情绪排泄器

## 项目概述

VoidPulse 是一个离线优先的匿名情绪释放工具，结合共识投票功能。核心原则：
- **文本不上传**：用户在释放页面输入的内容仅存在于前端内存，不会上传到服务器
- **匿名统计**：服务器只收集不可逆的数值统计（强度、标签、投票选项）
- **每日限制**：基于本地日期的每日一次释放和投票限制

## 技术栈

- **前端**: Vite + React + TypeScript + Tailwind CSS
- **后端**: Node.js + Express + SQLite
- **路由**: React Router

## 项目结构

```
voidpulse/
├── frontend/              # 前端项目
│   ├── src/
│   │   ├── pages/        # 页面组件
│   │   ├── components/   # 通用组件
│   │   ├── utils/        # 工具函数
│   │   ├── types/        # 类型定义
│   │   └── App.tsx       # 主应用
│   ├── package.json
│   └── vite.config.ts
├── backend/              # 后端项目
│   ├── src/
│   │   ├── routes/       # API 路由
│   │   ├── db/           # 数据库相关
│   │   └── server.ts     # 服务器入口
│   ├── package.json
│   └── tsconfig.json
├── shared/               # 共享类型定义（可选）
└── README.md
```

## 快速开始

### 前置要求

- Node.js 18+ 
- npm 或 yarn

### 启动开发环境

#### 方式一：使用启动脚本（推荐）

```bash
# 给启动脚本添加执行权限（首次运行）
chmod +x start.sh

# 运行启动脚本（会自动安装依赖并启动前后端）
./start.sh
```

#### 方式二：手动启动

##### 1. 安装依赖

```bash
# 安装前端依赖
cd frontend
npm install

# 安装后端依赖
cd ../backend
npm install
```

##### 2. 启动后端服务器

```bash
cd backend
npm run dev
```

后端将在 `http://localhost:3001` 启动

##### 3. 启动前端开发服务器

在另一个终端窗口：

```bash
cd frontend
npm run dev
```

前端将在 `http://localhost:5173` 启动

### 构建生产版本

```bash
# 前端
cd frontend
npm run build

# 后端
cd backend
npm run build
```

## 环境变量

### 后端 (.env)

```env
PORT=3001
NODE_ENV=development
DB_PATH=./data/voidpulse.db
```

## 核心功能

### 1. 释放功能
- 文本输入（≤500字）
- 情绪强度滑条（0-10）
- 标签选择（最多3个）
- 文本仅存在于内存，提交后立即销毁

### 2. 共识投票
- 每日1-2个问题
- 单选投票
- 查看聚合结果（百分比、参与人数）
- 支持多人投票并查看实时统计

### 3. 隐私保护
- 匿名ID（UUID，存储在localStorage）
- 文本不上传
- 服务器只收集统计数值

### 4. 本地测试多人投票
- 开发者工具：重置身份模拟不同用户
- 统计页面：查看所有投票的聚合数据
- 详见 [DEPLOYMENT.md](./DEPLOYMENT.md)

## API 文档

### GET /api/polls/today?day=YYYY-MM-DD
获取当日的投票问题

**响应**:
```json
{
  "polls": [
    {
      "pollId": "string",
      "question": "string",
      "options": [
        { "optionId": "string", "text": "string" }
      ]
    }
  ]
}
```

### POST /api/polls/vote
提交投票

**请求体**:
```json
{
  "pollId": "string",
  "optionId": "string",
  "anonId": "string",
  "clientDay": "YYYY-MM-DD"
}
```

**响应**:
```json
{
  "pollId": "string",
  "question": "string",
  "totalVotes": 0,
  "results": [
    {
      "optionId": "string",
      "text": "string",
      "count": 0,
      "percentage": 0
    }
  ]
}
```

### POST /api/release/record
记录释放统计（可选）

**请求体**:
```json
{
  "anonId": "string",
  "clientDay": "YYYY-MM-DD",
  "intensity": 0,
  "tags": ["string"]
}
```

**响应**:
```json
{
  "ok": true
}
```

## 数据模型

### 本地存储（localStorage）

- `anonId`: 匿名用户ID（UUID）
- `lastReleaseDate`: 最后释放日期（YYYY-MM-DD）
- `votedPolls`: 已投票记录 `{ [day]: { [pollId]: true } }`

### 数据库（SQLite）

- `release_events`: 释放统计
  - anonId, clientDay, intensity, tags, createdAt
- `poll_votes`: 投票记录
  - anonId, pollId, optionId, clientDay, createdAt
- `polls`: 投票问题（种子数据）
  - pollId, question, options (JSON), active

## 本地测试多人投票

如果你想在本地测试多人投票功能：

1. **使用开发者工具**（推荐）：
   - 访问 http://localhost:5173/dev-tools
   - 点击"重置身份"清除本地数据
   - 以新用户身份投票
   - 重复以上步骤模拟多个用户

2. **查看统计**：
   - 访问 http://localhost:5173/stats
   - 查看所有用户的投票聚合结果

3. **已投票后查看结果**：
   - 在投票页，如果已投票，可以点击"刷新结果"查看最新统计

## 部署到云端

要将应用部署到云端供多人使用，请参考：

- **[DEPLOY_QUICK_START.md](./DEPLOY_QUICK_START.md)** - 📖 **详细步骤指南（推荐新手）**
- [DEPLOYMENT.md](./DEPLOYMENT.md) - 完整部署文档和高级选项

## 开发规范

- 遵循 TypeScript 严格模式
- 代码格式化使用 Prettier
- 关键函数需要单元测试
- 提交前运行 lint 检查

## 许可证

MIT

