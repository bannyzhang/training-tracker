# Vercel 部署指南

## ✅ 已完成的配置

我已经为您完成了以下配置：

1. **修改了 `.env` 文件** - 配置 API 指向 Supabase Edge Functions
2. **更新了 `vercel.json`** - 简化为纯静态站点部署
3. **创建了 `.env.production`** - 生产环境变量
4. **构建了前端应用** - 已成功生成 `dist` 目录

## 🚀 部署步骤

### 步骤 1: 推送到 GitHub

由于需要 GitHub 认证，请在项目目录下手动执行以下命令：

```bash
cd "d:\trae project\trainingmanagement\微信培训足迹小程序开发方案"

# 如果还没有推送
git push -u origin master

# 如果需要创建新仓库，请访问 https://github.com/new 创建 training-tracker 仓库
```

### 步骤 2: 部署到 Vercel

#### 方式一：通过 Vercel Dashboard（推荐）

1. **访问 Vercel**
   - 打开 https://vercel.com
   - 使用 GitHub 账号登录

2. **导入项目**
   - 点击 "Add New Project"
   - 选择 "Import Git Repository"
   - 找到 `bannyzhang/training-tracker` 仓库
   - 点击 "Import"

3. **配置构建设置**
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

4. **添加环境变量**（关键！）
   点击 "Environment Variables"，添加以下变量：
   
   ```
   REACT_APP_API_URL = https://wufxqfokwjrgccyhvanc.supabase.co/functions/v1/api
   ```
   
   ```
   REACT_APP_SUPABASE_URL = https://wufxqfokwjrgccyhvanc.supabase.co
   ```
   
   ```
   REACT_APP_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind1ZnhxZm9rd2pyZ2NjeWh2YW5jIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU4MTUzOTEsImV4cCI6MjA5MTM5MTM5MX0.clRxgRCpv-MXEhmjzb_N6SLdTOoMyjrYdMeCTU2GKlY
   ```

5. **点击 Deploy**
   - 等待 2-5 分钟
   - 部署成功后会显示访问网址

#### 方式二：使用 Vercel CLI

```bash
# 安装 Vercel CLI
npm i -g vercel

# 登录 Vercel
vercel login

# 部署
vercel

# 生产环境部署
vercel --prod
```

## 📝 重要说明

### 后端 API

本项目使用 **Supabase Edge Functions** 作为后端 API，无需单独部署后端服务。

- API 地址：`https://wufxqfokwjrgccyhvanc.supabase.co/functions/v1/api`
- 所有后端逻辑都在 Supabase Edge Functions 中运行
- 数据库使用 Supabase PostgreSQL

### 测试账号

部署完成后，使用以下账号测试：

**管理员账号**：
- 手机号：`13800138000`
- 密码：`admin123`

**学员账号**：
- 手机号：`13800138001`
- 密码：`admin123`

## 🔧 故障排查

### 如果部署失败

1. **检查环境变量是否正确添加**
2. **检查 Vercel 构建日志**
   - 查看是否有构建错误
   - 确认 `dist` 目录是否正确生成

3. **如果 API 无法访问**
   - 确认 Supabase Edge Functions 已正确部署
   - 检查 Supabase 控制台中的函数日志

### 本地测试

```bash
# 本地开发
npm run dev

# 本地构建测试
npm run build

# 预览构建结果
npm run preview
```

## 📦 项目结构

```
微信培训足迹小程序开发方案/
├── src/                    # 前端源码
├── backend/                # 后端代码（仅供参考，实际使用 Supabase Functions）
├── supabase/functions/     # Supabase Edge Functions（实际的后端）
├── dist/                   # 构建产物（已生成）
├── .env                    # 开发环境配置
├── .env.production         # 生产环境配置
└── vercel.json             # Vercel 部署配置
```

## 🎉 完成

部署成功后，您将可以：
- 通过 Vercel 提供的 URL 访问应用
- 使用管理员账号管理培训项目和学员
- 学员可以查看培训足迹并提交作业

祝您部署顺利！🚀
