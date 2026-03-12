const Order = require('../models/Order');
const Dish = require('../models/Dish');

// 创建订单
exports.createOrder = async (req, res) => {
  try {
    const { items, notes, date, meal } = req.body;
    const userId = req.user.id;

    // 验证菜品并计算总价
    let totalAmount = 0;
    const dishItems = [];

    for (const item of items) {
      const dish = await Dish.findById(item.dishId);
      if (!dish) {
        return res.status(404).json({ message: `菜品 ${item.dishId} 不存在` });
      }
      if (dish.status !== 'available') {
        return res.status(400).json({ message: `菜品 ${dish.name} 不可用` });
      }
      
      const itemTotal = parseFloat(dish.price) * item.quantity;
      totalAmount += itemTotal;
      dishItems.push({
        dishId: item.dishId,
        quantity: item.quantity,
        price: parseFloat(dish.price),
        remark: item.remark || ''
      });
    }

    // 创建订单
    const orderId = await Order.create({
      userId,
      notes: notes || null,
      totalAmount: totalAmount || 0,
      orderDate: date || null,
      mealType: meal || 'lunch'
    });

    // 添加订单项目
    for (const item of dishItems) {
      await Order.addOrderItem(orderId, item.dishId, item.quantity, item.price);
    }

    // 获取完整订单信息
    const order = await Order.findById(orderId);
    const orderItems = await Order.findOrderItems(orderId);

    res.status(201).json({
      message: '下单成功',
      order: {
        ...order,
        items: orderItems
      }
    });
  } catch (error) {
    console.error('创建订单失败:', error);
    res.status(500).json({ message: '创建订单失败' });
  }
};

// 获取所有订单
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.findAll();
    
    // 为每个订单获取订单项
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const items = await Order.findOrderItems(order.id);
        return { ...order, items };
      })
    );

    res.json({ orders: ordersWithItems });
  } catch (error) {
    console.error('获取订单列表失败:', error);
    res.status(500).json({ message: '获取订单列表失败' });
  }
};

// 获取单个订单
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: '订单不存在' });
    }

    const items = await Order.findOrderItems(req.params.id);
    res.json({ order: { ...order, items } });
  } catch (error) {
    console.error('获取订单信息失败:', error);
    res.status(500).json({ message: '获取订单信息失败' });
  }
};

// 获取用户自己的订单
exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.findByUserId(req.user.id);
    
    // 为每个订单获取订单项
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const items = await Order.findOrderItems(order.id);
        return { ...order, items };
      })
    );

    res.json({ orders: ordersWithItems });
  } catch (error) {
    console.error('获取订单列表失败:', error);
    res.status(500).json({ message: '获取订单列表失败' });
  }
};

// 更新订单状态
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'preparing', 'ready', 'completed', 'cancelled'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: '无效的订单状态' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: '订单不存在' });
    }

    await Order.updateStatus(req.params.id, status);
    const updatedOrder = await Order.findById(req.params.id);
    const items = await Order.findOrderItems(req.params.id);

    res.json({
      message: '状态更新成功',
      order: { ...updatedOrder, items }
    });
  } catch (error) {
    console.error('更新订单状态失败:', error);
    res.status(500).json({ message: '更新订单状态失败' });
  }
};

// 获取统计信息
exports.getStatistics = async (req, res) => {
  try {
    const stats = await Order.getStatistics();
    res.json({ statistics: stats });
  } catch (error) {
    console.error('获取统计信息失败:', error);
    res.status(500).json({ message: '获取统计信息失败' });
  }
};

// 获取每日统计
exports.getDailyStatistics = async (req, res) => {
  try {
    const { date } = req.params;
    const stats = await Order.getDailyStatistics(date);
    res.json({ statistics: stats });
  } catch (error) {
    console.error('获取每日统计失败:', error);
    res.status(500).json({ message: '获取每日统计失败' });
  }
};
