const express = require('express');
const router = express.Router();
const { addStudent, getStudents, updateStudent, deleteStudent } = require('../controllers/userController');
const { protect, admin } = require('../middleware/auth');

// 添加学员
router.post('/', protect, admin, addStudent);

// 获取所有学员
router.get('/', protect, admin, getStudents);

// 更新学员信息
router.put('/:id', protect, admin, updateStudent);

// 删除学员
router.delete('/:id', protect, admin, deleteStudent);

module.exports = router;