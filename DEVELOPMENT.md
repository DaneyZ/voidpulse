# 开发指南

## 核心原则（必须遵守）

1. **文本不上传**：用户在释放页输入的文本永远不上传服务器，仅存在于前端 React state
2. **匿名统计**：服务器只接收不可逆的数值统计（intensity, tags, poll选项）
3. **每日限制**：基于本地日期的每日一次释放和每题一次投票限制

## 开发检查清单

### 前端

- [x] 文本输入仅使用 React state，不写入 localStorage
- [x] 提交时立即清空文本 state
- [x] anonId 生成和存储
- [x] 每日限制检查（释放、投票）
- [x] API 调用封装
- [x] 路由配置
- [x] UI 风格：极简、克制、无鸡汤

### 后端

- [x] 不接受文本字段的 API
- [x] 数据库去重（投票、释放）
- [x] 不记录/打印请求体（避免日志泄露）
- [x] 投票结果聚合计算
- [x] 种子数据初始化

### 测试

- [x] 单元测试框架准备（示例）
- [ ] 实际测试用例（待开发）

## 关键函数说明

### 前端 utils/storage.ts

- `getOrCreateAnonId()`: 生成或获取匿名ID
- `hasReleasedToday()`: 检查今天是否已释放
- `markReleasedToday()`: 标记今天已释放
- `hasVotedToday(pollId)`: 检查今天是否已投票某个poll
- `markVotedToday(pollId)`: 标记今天已投票

### 后端 db/schema.ts

- `initDatabase()`: 初始化数据库表结构
- `getTodayPolls()`: 获取今日投票问题
- `recordVote()`: 记录投票（带去重）
- `getVoteResults()`: 获取投票聚合结果
- `recordRelease()`: 记录释放统计（带去重）

## 常见问题

### Q: 如何修改投票问题？

A: 在 `backend/src/db/schema.ts` 的 `seedPolls()` 函数中修改种子数据，或直接在数据库中插入/更新 `polls` 表。

### Q: 如何重置用户的每日限制？

A: 清除浏览器 localStorage 中的 `lastReleaseDate` 和 `votedPolls` 键即可。

### Q: 文本真的不会上传吗？

A: 是的。前端代码中，文本仅存在于 React state，提交时只发送 `intensity`、`tags`、`anonId`、`clientDay`。后端 API 不接受文本字段。

### Q: 如何查看统计数据？

A: 可以查询 SQLite 数据库：
- `release_events`: 释放统计
- `poll_votes`: 投票记录
- 使用 SQL 进行聚合查询

## 部署注意事项

1. **数据库**: SQLite 文件需要持久化存储，确保 `data/` 目录有写权限
2. **CORS**: 生产环境需要正确配置 CORS
3. **环境变量**: 使用 `.env` 文件配置端口和数据库路径
4. **日志**: 确保生产环境不打印敏感信息
5. **前端构建**: 运行 `npm run build` 后，静态文件需要部署到 CDN 或静态服务器

## 下一步优化方向

1. 添加单元测试和集成测试
2. 实现投票结果的历史趋势（近7日）
3. 优化投票页：已投票后自动显示结果（无需重新投票）
4. 添加风险提示（自伤/自杀高风险）
5. 数据库备份策略
6. 性能优化（数据库索引、查询优化）

