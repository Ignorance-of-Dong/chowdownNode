const express = require('express');
const router = express.Router();
const dishController = require('../controllers/dishController');
const { authMiddleware, adminMiddleware } = require('../middlewares/auth');

// 获取所有菜品
router.get('/', dishController.getAllDishes);

// 获取可用菜品
router.get('/available', dishController.getAvailableDishes);

// 获取单个菜品
router.get('/:id', dishController.getDishById);

// 创建菜品（管理员）
router.post('/', authMiddleware, adminMiddleware, dishController.createDish);

// 更新菜品（管理员）
router.put('/:id', authMiddleware, adminMiddleware, dishController.updateDish);

// 删除菜品（管理员）
router.delete('/:id', authMiddleware, adminMiddleware, dishController.deleteDish);

module.exports = router;
