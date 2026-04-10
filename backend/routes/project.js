const express = require('express');
const router = express.Router();
const { getProjectSetting, updateProjectSetting } = require('../controllers/projectController');
const { protect, admin } = require('../middleware/auth');

// 获取项目设置
router.get('/', protect, getProjectSetting);

// 更新项目设置
router.put('/', protect, admin, updateProjectSetting);

module.exports = router;