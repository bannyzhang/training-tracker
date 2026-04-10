# 部署指南（超级简单版）

## 🎉 好消息！我已经为您配置好了一切！

现在只需要一个步骤：直接部署到 Vercel！

---

## 唯一的步骤：部署到 Vercel

### 方式一：拖拽上传（最简单，推荐）

1. **访问 Vercel**
   - 打开 https://vercel.com
   - 注册或登录账号

2. **创建新项目**
   - 点击 "Add New" → "Project"
   - 您会看到一个上传区域

3. **上传整个文件夹**
   - **重要**：在您的电脑上找到 `/workspace` 文件夹
   - 把整个文件夹**拖拽**到 Vercel 的上传区域
   - 或者点击 "Browse" 按钮选择文件夹
   - 等待上传完成

4. **配置环境变量（关键！）**
   在项目配置页面，找到 "Environment Variables" 部分，**添加以下3个变量**：

   ```
   SUPABASE_URL=https://wufxqfokwjrgccyhvanc.supabase.co
   ```

   ```
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind1ZnhxZm9rd2pyZ2NjeWh2YW5jIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NTgxNTM5MSwiZXhwIjoyMDkxMzkxMzkxfQ.lPyKzNlBoXGlKcCD8zkFPOuctLbsd-DQqeLF1v-XNQE
   ```

   ```
   JWT_SECRET=my-training-tracker-secret-key-2024
   ```

   **注意**：每个变量单独添加，点击 "Add" 按钮添加下一个。

5. **部署！**
   - 确认配置都正确
   - 点击 "Deploy" 按钮
   - 等待 2-5 分钟

6. **完成！**
   - 部署成功后，您会看到一个网址，类似：`https://training-tracker.vercel.app`
   - 点击访问即可！

---

## 测试账号

部署完成后，使用以下账号测试：

- **管理员账号**：
  - 手机号：`13800138000`
  - 密码：`admin123`

- **学员账号**：
  - 手机号：`13800138001`
  - 密码：`admin123`

---

## 常见问题

### Q: 怎么找到 /workspace 文件夹？
A: 如果您在使用云端开发环境，可以先下载整个项目到本地，然后上传。

### Q: 部署失败怎么办？
A: 检查环境变量是否正确添加，特别是 `SUPABASE_SERVICE_ROLE_KEY` 和 `JWT_SECRET`。

### Q: 怎么更新代码？
A: 在 Vercel 项目页面，点击 "Redeploy" 按钮即可重新部署。

---

## 重要提示

⚠️ **请确保在 Supabase 中已经执行了 SQL 脚本创建表结构！**

如果还没有，请在 Supabase 控制台中：
1. 点击 "SQL Editor"
2. 新建查询
3. 复制 [backend/supabase-init.sql](file:///workspace/backend/supabase-init.sql) 的内容
4. 点击 "Run" 执行

---

祝您部署顺利！🎉
