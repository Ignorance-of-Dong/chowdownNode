const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// 微信登录
router.post('/wechat-login', authController.wechatLogin);

// 管理员登录
router.post('/admin-login', authController.adminLogin);

module.exports = router;
