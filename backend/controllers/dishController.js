const Dish = require('../models/Dish');
const path = require('path');
const fs = require('fs');

// 获取所有菜品
exports.getAllDishes = async (req, res) => {
  try {
    const dishes = await Dish.findAll();
    res.json({ dishes });
  } catch (error) {
    console.error('获取菜品列表失败:', error);
    res.status(500).json({ message: '获取菜品列表失败' });
  }
};

// 获取可用菜品
exports.getAvailableDishes = async (req, res) => {
  try {
    const dishes = await Dish.findByStatus('available');
    res.json({ dishes });
  } catch (error) {
    console.error('获取菜品列表失败:', error);
    res.status(500).json({ message: '获取菜品列表失败' });
  }
};

// 获取单个菜品
exports.getDishById = async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id);
    if (!dish) {
      return res.status(404).json({ message: '菜品不存在' });
    }
    res.json({ dish });
  } catch (error) {
    console.error('获取菜品信息失败:', error);
    res.status(500).json({ message: '获取菜品信息失败' });
  }
};

// 创建菜品
exports.createDish = async (req, res) => {
  try {
    const { name, description, price, category, status } = req.body;
    let image = '';
    
    if (req.file) {
      image = `/uploads/${req.file.filename}`;
    }

    const dishId = await Dish.create({
      name,
      description,
      price: parseFloat(price),
      image,
      category,
      status
    });

    const dish = await Dish.findById(dishId);
    res.status(201).json({ message: '创建成功', dish });
  } catch (error) {
    console.error('创建菜品失败:', error);
    res.status(500).json({ message: '创建菜品失败' });
  }
};

// 更新菜品
exports.updateDish = async (req, res) => {
  try {
    const { name, description, price, category, status, isActive } = req.body;
    
    const dish = await Dish.findById(req.params.id);
    if (!dish) {
      return res.status(404).json({ message: '菜品不存在' });
    }

    let image = dish.image;
    if (req.file) {
      // 删除旧图片
      if (dish.image) {
        const oldPath = path.join(__dirname, '..', dish.image);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      image = `/uploads/${req.file.filename}`;
    }

    // 处理 isActive 到 status 的转换
    let dishStatus = status;
    if (isActive !== undefined) {
      dishStatus = isActive ? 'available' : 'unavailable';
    }

    await Dish.update(req.params.id, {
      name: name || dish.name,
      description: description !== undefined ? description : dish.description,
      price: price !== undefined ? parseFloat(price) : dish.price,
      image,
      category: category || dish.category,
      status: dishStatus || dish.status
    });

    const updatedDish = await Dish.findById(req.params.id);
    res.json({ message: '更新成功', dish: updatedDish });
  } catch (error) {
    console.error('更新菜品失败:', error);
    res.status(500).json({ message: '更新菜品失败' });
  }
};

// 删除菜品
exports.deleteDish = async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id);
    if (!dish) {
      return res.status(404).json({ message: '菜品不存在' });
    }

    // 删除图片
    if (dish.image) {
      const imagePath = path.join(__dirname, '..', dish.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await Dish.delete(req.params.id);
    res.json({ message: '删除成功' });
  } catch (error) {
    console.error('删除菜品失败:', error);
    res.status(500).json({ message: '删除菜品失败' });
  }
};
