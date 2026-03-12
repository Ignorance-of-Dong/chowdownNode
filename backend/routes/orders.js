const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authMiddleware, adminMiddleware } = require('../middlewares/auth');

// 创建订单
router.post('/', authMiddleware, orderController.createOrder);

// 获取所有订单（管理员）
router.get('/', authMiddleware, adminMiddleware, orderController.getAllOrders);

// 获取我的订单
router.get('/my', authMiddleware, orderController.getUserOrders);

// 获取单个订单
router.get('/:id', authMiddleware, orderController.getOrderById);

// 更新订单状态（管理员）
router.put('/:id/status', authMiddleware, adminMiddleware, orderController.updateOrderStatus);

module.exports = router;
