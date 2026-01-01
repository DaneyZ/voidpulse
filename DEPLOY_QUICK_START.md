# 🚀 快速部署指南 - VoidPulse 到云端

本指南将帮你把 VoidPulse 部署到云端，让任何人都可以访问并使用。

## 📋 准备工作

1. **GitHub 账号**：如果没有，去 [github.com](https://github.com) 注册
2. **将代码推送到 GitHub**：
   ```bash
   # 在项目根目录执行
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/你的用户名/voidpulse.git
   git push -u origin main
   ```

---

## 🎯 方案一：Railway + Vercel（推荐，最简单）

### 第一步：部署后端到 Railway

1. **注册 Railway**
   - 访问 [railway.app](https://railway.app)
   - 点击 "Login" → 选择 "Login with GitHub"
   - 授权 Railway 访问你的 GitHub

2. **创建新项目**
   - 点击 "New Project"
   - 选择 "Deploy from GitHub repo"
   - 选择你的 `voidpulse` 仓库

3. **配置后端服务**
   - Railway 会自动检测项目
   - 点击服务名称进入设置
   - 在 "Settings" → "Root Directory" 设置为 `backend`
   - 在 "Settings" → "Build Command" 设置为 `npm install && npm run build`
   - 在 "Settings" → "Start Command" 设置为 `npm start`

4. **设置环境变量**
   - 进入 "Variables" 标签
   - 添加以下环境变量：
     ```
     NODE_ENV=production
     PORT=3001
     FRONTEND_URL=https://你的vercel域名.vercel.app
     ```
   - ⚠️ 先保存，稍后部署前端后再回来更新 `FRONTEND_URL`

5. **获取后端URL**
   - 部署成功后，Railway 会给你一个 URL，例如：`https://voidpulse-production.up.railway.app`
   - 复制这个 URL，稍后要用

### 第二步：部署前端到 Vercel

1. **注册 Vercel**
   - 访问 [vercel.com](https://vercel.com)
   - 点击 "Sign Up" → 选择 "Continue with GitHub"
   - 授权 Vercel 访问你的 GitHub

2. **导入项目**
   - 点击 "Add New..." → "Project"
   - 找到你的 `voidpulse` 仓库，点击 "Import"

3. **配置前端**
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`（点击 "Edit" 修改）
   - **Build Command**: `npm run build`（自动检测）
   - **Output Directory**: `dist`（自动检测）
   - **Install Command**: `npm install`（自动检测）

4. **设置环境变量**
   - 在 "Environment Variables" 部分
   - 添加：
     ```
     VITE_API_URL=https://你的railway后端URL
     ```
   - 例如：`VITE_API_URL=https://voidpulse-production.up.railway.app`

5. **部署**
   - 点击 "Deploy"
   - 等待部署完成（通常 1-2 分钟）

6. **获取前端URL**
   - 部署成功后，Vercel 会给你一个 URL，例如：`https://voidpulse.vercel.app`
   - 复制这个 URL

### 第三步：更新 CORS 配置

1. **回到 Railway**
   - 进入后端服务的 "Variables"
   - 更新 `FRONTEND_URL` 为你的 Vercel URL：
     ```
     FRONTEND_URL=https://voidpulse.vercel.app
     ```
   - Railway 会自动重新部署

### 第四步：测试

访问你的 Vercel URL，测试以下功能：
- ✅ 首页正常显示
- ✅ 可以释放
- ✅ 可以投票
- ✅ 查看统计页面
- ✅ 多人可以同时使用（用不同设备测试）

---

## 🎯 方案二：Render（免费额度更大）

### 后端部署到 Render

1. **注册 Render**
   - 访问 [render.com](https://render.com)
   - 点击 "Get Started for Free" → 选择 "Sign up with GitHub"

2. **创建 Web Service**
   - 点击 "New +" → "Web Service"
   - 连接你的 GitHub 仓库

3. **配置服务**
   - **Name**: `voidpulse-backend`
   - **Environment**: Node
   - **Region**: 选择离你最近的（如 Singapore）
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`

4. **环境变量**
   - 添加：
     ```
     NODE_ENV=production
     PORT=10000
     FRONTEND_URL=https://你的render前端URL.onrender.com
     ```
   - ⚠️ Render 的端口是 10000，不是 3001

5. **创建服务**
   - 点击 "Create Web Service"
   - 等待部署完成
   - 复制你的服务 URL（如 `https://voidpulse-backend.onrender.com`）

### 前端部署到 Render

1. **创建 Static Site**
   - 点击 "New +" → "Static Site"
   - 连接同一个 GitHub 仓库

2. **配置**
   - **Name**: `voidpulse-frontend`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`

3. **环境变量**
   - 添加：
     ```
     VITE_API_URL=https://voidpulse-backend.onrender.com
     ```

4. **部署**
   - 点击 "Create Static Site"
   - 等待部署完成
   - 你会得到一个 URL（如 `https://voidpulse-frontend.onrender.com`）

5. **更新后端 CORS**
   - 回到后端服务，更新 `FRONTEND_URL` 为前端 URL
   - 服务会自动重新部署

---

## 📝 部署后配置

### 自定义域名（可选）

#### Vercel 自定义域名
1. 在 Vercel 项目设置中，进入 "Domains"
2. 添加你的域名
3. 按照提示配置 DNS

#### Railway 自定义域名
1. 在 Railway 服务设置中，进入 "Settings" → "Networking"
2. 添加自定义域名
3. 按照提示配置 DNS

### 数据库持久化

**注意**：Railway 和 Render 的免费版可能会在服务不活跃时休眠，导致 SQLite 数据丢失。

**解决方案**：
1. **Railway**: 使用 Railway 的 PostgreSQL 插件（免费）
2. **Render**: 使用 Render 的 PostgreSQL 服务（免费）
3. 或者定期备份数据库文件

---

## 🔧 故障排查

### 问题1: 前端无法连接后端 API

**检查清单**：
- ✅ 确认 `VITE_API_URL` 环境变量已正确设置
- ✅ 确认后端 URL 包含协议（`https://`）
- ✅ 确认后端服务正在运行（访问后端 URL 应该看到健康检查）
- ✅ 检查浏览器控制台的错误信息

### 问题2: CORS 错误

**解决方法**：
1. 确认后端的 `FRONTEND_URL` 环境变量包含前端 URL
2. 确认 URL 格式正确（不需要尾部斜杠）
3. 如果使用多个前端域名，用逗号分隔：`FRONTEND_URL=https://app1.com,https://app2.com`

### 问题3: 数据库连接错误

**解决方法**：
1. 确认 `data/` 目录有写权限（Railway/Render 应该自动处理）
2. 如果使用 PostgreSQL，确认连接字符串正确

### 问题4: 部署后没有数据

**原因**：每次部署可能会重置数据库（SQLite）
**解决**：迁移到 PostgreSQL 或设置数据库备份

---

## 📊 监控和维护

### 查看日志

**Railway**:
- 在服务页面，点击 "Deployments" → 选择最新的部署 → 查看日志

**Vercel**:
- 在项目页面，点击 "Deployments" → 选择部署 → 查看函数日志

**Render**:
- 在服务页面，点击 "Logs" 标签

### 监控服务状态

- 使用 [UptimeRobot](https://uptimerobot.com) 监控服务可用性
- 设置邮件/短信通知

---

## 🎉 完成！

部署完成后，你的应用就可以供任何人使用了！

**测试清单**：
- [ ] 访问前端 URL，页面正常加载
- [ ] 可以完成释放流程
- [ ] 可以投票并查看结果
- [ ] 统计页面显示数据
- [ ] 用不同设备测试多人使用
- [ ] 隐私页面正常显示

**下一步**：
- 分享你的应用 URL 给朋友使用
- 配置自定义域名（可选）
- 设置数据库备份（如果使用 SQLite）
- 考虑迁移到 PostgreSQL（如果用户量大）

---

## 💡 提示

- **Railway 免费额度**：每月 $5 免费额度，适合小项目
- **Vercel 免费额度**：无限带宽，适合静态站点
- **Render 免费额度**：免费服务可能会休眠，唤醒需要等待

选择哪个方案取决于你的需求和预算！

