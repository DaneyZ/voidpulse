# 项目结构说明

## 目录结构

```
voidpulse/
├── frontend/                    # 前端项目（Vite + React + TypeScript）
│   ├── src/
│   │   ├── pages/              # 页面组件
│   │   │   ├── Home.tsx       # 首页：显示状态、入口按钮
│   │   │   ├── Release.tsx    # 释放页：文本输入、强度、标签
│   │   │   ├── ReleaseConfirm.tsx  # 释放确认页：完成动画
│   │   │   ├── Poll.tsx       # 投票页：投票问题、结果显示
│   │   │   ├── Consensus.tsx  # 共识看板（MVP版本简化为重定向）
│   │   │   └── Privacy.tsx    # 隐私说明页
│   │   ├── utils/             # 工具函数
│   │   │   ├── storage.ts     # localStorage操作、anonId生成
│   │   │   └── api.ts         # API调用封装
│   │   ├── types.ts           # 类型定义
│   │   ├── App.tsx            # 路由配置
│   │   └── main.tsx           # 入口文件
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
├── backend/                     # 后端项目（Node + Express + SQLite）
│   ├── src/
│   │   ├── routes/            # API路由
│   │   │   ├── polls.ts      # 投票相关API
│   │   │   └── release.ts    # 释放统计API
│   │   ├── db/               # 数据库相关
│   │   │   └── schema.ts     # 数据库schema、CRUD操作
│   │   ├── types.ts          # 类型定义
│   │   └── server.ts         # 服务器入口
│   ├── package.json
│   └── tsconfig.json
│
├── shared/                     # 共享类型定义（可选）
│   └── types.ts
│
├── data/                      # 数据库文件目录（自动创建）
│   └── voidpulse.db          # SQLite数据库文件
│
├── README.md                  # 项目说明
├── PROJECT_STRUCTURE.md      # 本文件
├── start.sh                  # 一键启动脚本
└── .gitignore
```

## 核心功能实现

### 1. 文本不上传机制

- **前端**: 文本仅存储在 React `useState` 中（内存）
- **提交时**: 点击"释放"后立即清空 state，不保存到任何持久化存储
- **API**: `POST /api/release/record` 不接受文本字段，只接收 intensity、tags、anonId、clientDay

### 2. 匿名ID生成

- 首次访问时生成 UUID v4
- 存储在 `localStorage` 的 `anonId` 键
- 用于服务端去重，不绑定任何可识别信息

### 3. 每日限制

- **释放限制**: 基于本地日期的 `YYYY-MM-DD` 格式
- **投票限制**: 每个 poll 每天只能投票一次（anonId + pollId + clientDay 唯一）
- 使用 `localStorage` 存储：
  - `lastReleaseDate`: 最后释放日期
  - `votedPolls`: `{ [day]: { [pollId]: true } }` 格式

### 4. 数据库去重

- **投票去重**: `(anonId, pollId, clientDay)` 唯一约束
- **释放去重**: `(anonId, clientDay)` 唯一约束
- 使用 SQLite 的 `UNIQUE` 约束实现

### 5. 数据流

```
用户输入文本（内存）
    ↓
点击"释放"
    ↓
发送统计数据（intensity, tags, anonId, clientDay）
    ↓
立即销毁文本（清空state）
    ↓
跳转到确认页
```

## API 端点

### GET /api/polls/today?day=YYYY-MM-DD
返回当日的投票问题列表

### POST /api/polls/vote
提交投票，返回聚合结果（百分比、票数）

### POST /api/release/record
记录释放统计（静默处理，不影响用户体验）

## 数据库表结构

### polls
- pollId (TEXT PRIMARY KEY)
- question (TEXT)
- options (TEXT, JSON格式)
- active (INTEGER)

### poll_votes
- id (INTEGER PRIMARY KEY)
- anonId (TEXT)
- pollId (TEXT)
- optionId (TEXT)
- clientDay (TEXT)
- UNIQUE(anonId, pollId, clientDay)

### release_events
- id (INTEGER PRIMARY KEY)
- anonId (TEXT)
- clientDay (TEXT)
- intensity (INTEGER)
- tags (TEXT, JSON格式)
- UNIQUE(anonId, clientDay)

