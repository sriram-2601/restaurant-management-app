const express = require('express');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

const VALID_STATUSES = ['pending', 'preparing', 'ready', 'delivered'];

// Create order (customers)
router.post('/', authenticateToken, authorizeRoles('customer'), async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Order must include at least one item' });
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const entry of items) {
      const menuItemId = entry.menuItem || entry.item;
      const quantity = Number(entry.quantity);
      if (!menuItemId || !Number.isInteger(quantity) || quantity <= 0) {
        return res.status(400).json({ message: 'Each order item requires a valid menuItem and positive integer quantity' });
      }

      const menuItem = await MenuItem.findById(menuItemId);
      if (!menuItem || !menuItem.available) {
        return res.status(400).json({ message: `Item ${menuItemId} not available` });
      }

      orderItems.push({
        menuItem: menuItemId,
        quantity,
        price: menuItem.price,
      });
      totalAmount += menuItem.price * quantity;
    }

    const order = new Order({
      customer: req.user.id,
      items: orderItems,
      totalAmount,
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
    const orders = await Order.find()
      .populate('customer', 'name email')
      .populate('items.menuItem');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update order status (staff/admin)
router.put('/:id/status', authenticateToken, authorizeRoles('staff', 'admin'), async (req, res) => {
  try {
    const { status } = req.body;
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}` });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: Date.now() },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
