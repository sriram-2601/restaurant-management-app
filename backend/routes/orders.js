const express = require('express');
const Order = require('../models/Order');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Create order (customers)
router.post('/', authenticateToken, authorizeRoles('customer'), async (req, res) => {
  try {
    const { items } = req.body;
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItem);
      if (!menuItem || !menuItem.available) {
        return res.status(400).json({ message: `Item ${item.menuItem} not available` });
      }
      orderItems.push({
        menuItem: item.menuItem,
        quantity: item.quantity,
        price: menuItem.price
      });
      totalAmount += menuItem.price * item.quantity;
    }

    const order = new Order({
      customer: req.user.id,
      items: orderItems,
      totalAmount
    });
    await order.save();

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get orders for customer
router.get('/my-orders', authenticateToken, authorizeRoles('customer'), async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user.id }).populate('items.menuItem');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all orders (staff/admin)
router.get('/', authenticateToken, authorizeRoles('staff', 'admin'), async (req, res) => {
  try {
    const orders = await Order.find().populate('customer', 'name email').populate('items.menuItem');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update order status (staff/admin)
router.put('/:id/status', authenticateToken, authorizeRoles('staff', 'admin'), async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status, updatedAt: Date.now() }, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
