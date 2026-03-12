const User = require('../models/User');

// 获取当前登录用户信息
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }
    res.json({
      user: {
        id: user.id,
        nickname: user.nickname,
        avatar: user.avatar,
        role: user.role
      }
    });
  } catch (error) {
    console.error('获取当前用户信息失败:', error);
    res.status(500).json({ message: '获取当前用户信息失败' });
  }
};

// 获取所有成员
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll();
    res.json({ users });
  } catch (error) {
    console.error('获取成员列表失败:', error);
    res.status(500).json({ message: '获取成员列表失败' });
  }
};

// 获取单个成员
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: '成员不存在' });
    }
    res.json({ user });
  } catch (error) {
    console.error('获取成员信息失败:', error);
    res.status(500).json({ message: '获取成员信息失败' });
  }
};

// 更新成员
exports.updateUser = async (req, res) => {
  try {
    const { nickname, avatar, role } = req.body;
    
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: '成员不存在' });
    }

    await User.update(req.params.id, { nickname, avatar, role });
    const updatedUser = await User.findById(req.params.id);
    
    res.json({ message: '更新成功', user: updatedUser });
  } catch (error) {
    console.error('更新成员失败:', error);
    res.status(500).json({ message: '更新成员失败' });
  }
};

// 更新当前用户资料
exports.updateProfile = async (req, res) => {
  try {
    const { nickname, avatar } = req.body;
    const userId = req.user.id;

    await User.update(userId, { 
      nickname: nickname || undefined, 
      avatar: avatar || undefined, 
      role: req.user.role 
    });

    const updatedUser = await User.findById(userId);

    res.json({
      message: '更新成功',
      user: {
        id: updatedUser.id,
        nickname: updatedUser.nickname,
        avatar: updatedUser.avatar,
        role: updatedUser.role
      }
    });
  } catch (error) {
    console.error('更新资料失败:', error);
    res.status(500).json({ message: '更新资料失败' });
  }
};

// 删除成员
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: '成员不存在' });
    }
    
    // 不允许删除管理员
    if (user.role === 'admin') {
      return res.status(403).json({ message: '不能删除管理员' });
    }

    await User.delete(req.params.id);
    res.json({ message: '删除成功' });
  } catch (error) {
    console.error('删除成员失败:', error);
    res.status(500).json({ message: '删除成员失败' });
  }
};
