const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');

// 加载环境变量
dotenv.config();

// 连接内存数据库
connectDB();

const app = express();

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件
app.use('/uploads', express.static('./uploads'));

// 路由
const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const nodeRoutes = require('./routes/nodes');
const assignmentRoutes = require('./routes/assignments');
const projectRoutes = require('./routes/project');

app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/nodes', nodeRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/project', projectRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// 404处理
app.use((req, res) => {
  res.status(404).json({ message: '接口不存在' });
});

// 错误处理
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: '服务器错误' });
});

// 创建上传目录
const fs = require('fs');
if (!fs.existsSync('./uploads')) {
  fs.mkdirSync('./uploads');
}

// 启动服务器
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
});

module.exports = app;