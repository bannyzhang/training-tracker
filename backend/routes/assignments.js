const express = require('express');
const router = express.Router();
const { upload, getAssignments, getStudentAssignments, submitAssignment, gradeAssignment, deleteAssignment } = require('../controllers/assignmentController');
const { protect, admin } = require('../middleware/auth');

// 获取所有作业（管理员）
router.get('/', protect, admin, getAssignments);

// 获取学员的作业（学员）
router.get('/student', protect, getStudentAssignments);

// 提交作业
router.post('/', protect, upload.single('file'), submitAssignment);

// 标记作业为已批改
router.put('/:id/grade', protect, admin, gradeAssignment);

// 删除作业
router.delete('/:id', protect, admin, deleteAssignment);

module.exports = router;