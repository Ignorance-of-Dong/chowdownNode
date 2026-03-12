const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authMiddleware, adminMiddleware } = require('../middlewares/auth');

// 获取当前登录用户信息
router.get('/me', authMiddleware, userController.getCurrentUser);

// 更新当前用户资料
router.put('/profile', authMiddleware, userController.updateProfile);

// 获取所有成员（管理员）
router.get('/', authMiddleware, adminMiddleware, userController.getAllUsers);

// 获取单个成员
router.get('/:id', authMiddleware, userController.getUserById);

// 更新成员（管理员）
router.put('/:id', authMiddleware, adminMiddleware, userController.updateUser);

// 删除成员（管理员）
router.delete('/:id', authMiddleware, adminMiddleware, userController.deleteUser);

module.exports = router;
