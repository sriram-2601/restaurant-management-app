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

    const revenueAgg = await Order.aggregate([
      { $match: { status: 'delivered' } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          itemsSold: { $sum: { $sum: '$items.quantity' } },
        },
      },
    ]);

    const stockItems = await Stock.find();

    res.json({
      totalOrders,
      pendingOrders,
      completedOrders,
      totalRevenue: revenueAgg[0]?.totalRevenue || 0,
      itemsSold: revenueAgg[0]?.itemsSold || 0,
      stockItems,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// List all stock items
router.get('/stock', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const stockItems = await Stock.find();
    res.json(stockItems);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update stock
router.put('/stock/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { quantity } = req.body;
    if (typeof quantity !== 'number' || Number.isNaN(quantity) || quantity < 0) {
      return res.status(400).json({ message: 'Quantity must be a non-negative number' });
    }
    const stock = await Stock.findByIdAndUpdate(
      req.params.id,
      { quantity, lastUpdated: Date.now() },
      { new: true }
    );
    if (!stock) return res.status(404).json({ message: 'Stock item not found' });
    res.json(stock);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add new stock item
router.post('/stock', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { itemName, quantity, unit, minThreshold } = req.body;
    if (!itemName || typeof quantity !== 'number' || Number.isNaN(quantity) || quantity < 0) {
      return res.status(400).json({ message: 'Valid itemName and non-negative quantity are required' });
    }
    const stock = new Stock({ itemName, quantity, unit, minThreshold });
    await stock.save();
    res.status(201).json(stock);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
