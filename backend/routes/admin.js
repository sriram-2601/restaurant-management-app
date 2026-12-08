const express = require('express');
const Order = require('../models/Order');
const Stock = require('../models/Stock');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Get sales stats
router.get('/stats', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const pendingOrders = await Order.countDocuments({ status: 'pending' });
    const completedOrders = await Order.countDocuments({ status: 'delivered' });

    const totalRevenue = await Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);

    const stockItems = await Stock.find();

    res.json({
      totalOrders,
      pendingOrders,
      completedOrders,
      totalRevenue: totalRevenue[0]?.total || 0,
      stockItems
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update stock
router.put('/stock/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { quantity } = req.body;
    const stock = await Stock.findByIdAndUpdate(req.params.id, { quantity, lastUpdated: Date.now() }, { new: true });
    if (!stock) return res.status(404).json({ message: 'Stock item not found' });
    res.json(stock);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add new stock item
router.post('/stock', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const stock = new Stock(req.body);
    await stock.save();
    res.status(201).json(stock);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
