const jwt = require('jsonwebtoken');
const axios = require('axios');
const User = require('../models/User');
const jwtConfig = require('../config/jwt');

// 微信登录
exports.wechatLogin = async (req, res) => {
  try {
    const { code, nickname, avatar } = req.body;

    if (!code) {
      return res.status(400).json({ message: '缺少登录凭证' });
    }

    // 调用微信 API 获取 openid
    const wxAppId = process.env.WX_APPID;
    const wxSecret = process.env.WX_SECRET;
    
    let openId;
    
    if (wxAppId && wxSecret) {
      try {
        const wxRes = await axios.get('https://api.weixin.qq.com/sns/jscode2session', {
          params: {
            appid: wxAppId,
            secret: wxSecret,
            js_code: code,
            grant_type: 'authorization_code'
          },
          timeout: 5000
        });
        
        if (wxRes.data.errcode) {
          console.log('微信登录失败，使用模拟登录:', wxRes.data.errmsg);
          openId = `dev_openid_${code}`;
        } else {
          openId = wxRes.data.openid;
        }
      } catch (wxError) {
        console.log('微信 API 调用失败，使用模拟登录:', wxError.message);
        openId = `dev_openid_${code}`;
      }
    } else {
      openId = `dev_openid_${code}`;
    }

    let user = await User.findByOpenId(openId);

    if (!user) {
      // 新用户，没有传昵称则先不创建，返回需要注册的标识
      if (!nickname) {
        // 先创建一个临时用户
        const userId = await User.create({
          openId,
          nickname: '',
          avatar: ''
        });
        user = await User.findById(userId);
        
        return res.json({
          message: '需要注册',
          needRegister: true,
          token: '',
          user: {
            id: user.id,
            nickname: '',
            avatar: '',
            role: 'member'
          }
        });
      }
      
      // 有昵称，直接创建
      const userId = await User.create({
        openId,
        nickname: nickname,
        avatar: avatar || ''
      });
      user = await User.findById(userId);
    } else if (nickname || avatar) {
      // 更新用户信息
      await User.update(user.id, { 
        nickname: nickname || user.nickname, 
        avatar: avatar || user.avatar, 
        role: user.role 
      });
      user = await User.findById(user.id);
    }

    // 检查用户是否已设置昵称
    if (!user.nickname || user.nickname === '微信用户') {
      const token = jwt.sign(
        { id: user.id, openId: user.open_id, role: user.role },
        jwtConfig.secret,
        { expiresIn: jwtConfig.expiresIn }
      );
      
      return res.json({
        message: '需要注册',
        needRegister: true,
        token,
        user: {
          id: user.id,
          nickname: '',
          avatar: user.avatar,
          role: user.role
        }
      });
    }

    // 生成JWT
    const token = jwt.sign(
      { id: user.id, openId: user.open_id, role: user.role },
      jwtConfig.secret,
      { expiresIn: jwtConfig.expiresIn }
    );

    res.json({
      message: '登录成功',
      token,
      user: {
        id: user.id,
        nickname: user.nickname,
        avatar: user.avatar,
        role: user.role
      }
    });
  } catch (error) {
    console.error('登录失败:', error);
    res.status(500).json({ message: '登录失败' });
  }
};

// 管理员登录
exports.adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (username === 'admin' && password === 'admin123') {
      let user = await User.findByOpenId('mock_openid_admin_001');
      
      if (!user) {
        const userId = await User.create({
          openId: 'mock_openid_admin_001',
          nickname: '管理员',
          avatar: '',
          role: 'admin'
        });
        user = await User.findById(userId);
      }

      const token = jwt.sign(
        { id: user.id, openId: user.open_id, role: user.role },
        jwtConfig.secret,
        { expiresIn: jwtConfig.expiresIn }
      );

      res.json({
        message: '登录成功',
        token,
        user: {
          id: user.id,
          nickname: user.nickname,
          avatar: user.avatar,
          role: user.role
        }
      });
    } else {
      res.status(401).json({ message: '用户名或密码错误' });
    }
  } catch (error) {
    console.error('管理员登录失败:', error);
    res.status(500).json({ message: '登录失败' });
  }
};
