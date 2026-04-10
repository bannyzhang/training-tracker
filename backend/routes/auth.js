const express = require('express');
const router = express.Router();
const { login, adminLogin, getCurrentUser } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

// 学员登录
router.post('/login', login);

// 管理员登录
router.post('/admin/login', adminLogin);

// 获取当前用户信息
router.get('/me', protect, getCurrentUser);

module.exports = router;