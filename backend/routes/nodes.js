const express = require('express');
const router = express.Router();
const { getNodes, getPublishedNodes, addNode, updateNode, deleteNode, toggleNodeStatus } = require('../controllers/nodeController');
const { protect, admin } = require('../middleware/auth');

// 获取所有培训节点（管理员）
router.get('/', protect, admin, getNodes);

// 获取已发布的培训节点（学员）
router.get('/published', protect, getPublishedNodes);

// 添加培训节点
router.post('/', protect, admin, addNode);

// 更新培训节点
router.put('/:id', protect, admin, updateNode);

// 删除培训节点
router.delete('/:id', protect, admin, deleteNode);

// 发布/隐藏节点
router.put('/:id/toggle', protect, admin, toggleNodeStatus);

module.exports = router;