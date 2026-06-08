const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// @route   GET /api/reports/dashboard
// @desc    Get dashboard statistics
// @access  Private
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    // Get counts
    const [supplierCount] = await pool.query('SELECT COUNT(*) as count FROM Supplier');
    const [shipmentCount] = await pool.query('SELECT COUNT(*) as count FROM Shipment');
    const [deliveryCount] = await pool.query('SELECT COUNT(*) as count FROM Delivery');

    // Get status breakdowns
    const [shipmentStatus] = await pool.query(`
      SELECT shipmentStatus, COUNT(*) as count 
      FROM Shipment 
      GROUP BY shipmentStatus
    `);

    const [deliveryStatus] = await pool.query(`
      SELECT deliveryStatus, COUNT(*) as count 
      FROM Delivery 
      GROUP BY deliveryStatus
    `);

    // Get recent activities
    const [recentSuppliers] = await pool.query('SELECT * FROM Supplier ORDER BY createdAt DESC LIMIT 5');
    const [recentShipments] = await pool.query(`
      SELECT s.*, sup.supplierName 
      FROM Shipment s 
      LEFT JOIN Supplier sup ON s.supplierCode = sup.supplierCode 
      ORDER BY s.createdAt DESC LIMIT 5
    `);
    const [recentDeliveries] = await pool.query(`
      SELECT d.*, s.destination 
      FROM Delivery d 
      LEFT JOIN Shipment s ON d.shipmentNumber = s.shipmentNumber 
      ORDER BY d.createdAt DESC LIMIT 5
    `);

    // Get total quantity delivered
    const [totalQuantity] = await pool.query('SELECT SUM(quantityDelivered) as total FROM Delivery');

    res.json({
      success: true,
      statistics: {
        totalSuppliers: supplierCount[0].count,
        totalShipments: shipmentCount[0].count,
        totalDeliveries: deliveryCount[0].count,
        totalQuantityDelivered: totalQuantity[0].total || 0
      },
      shipmentStatusBreakdown: shipmentStatus,
      deliveryStatusBreakdown: deliveryStatus,
      recentActivities: {
        suppliers: recentSuppliers,
        shipments: recentShipments,
        deliveries: recentDeliveries
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching dashboard data'
    });
  }
});

// @route   GET /api/reports/supplier-performance
// @desc    Get supplier performance report
// @access  Private
router.get('/supplier-performance', authenticateToken, async (req, res) => {
  try {
    const [performance] = await pool.query(`
      SELECT 
        s.supplierCode,
        s.supplierName,
        COUNT(DISTINCT sh.shipmentNumber) as totalShipments,
        COUNT(DISTINCT d.deliveryCode) as totalDeliveries,
        SUM(d.quantityDelivered) as totalQuantityDelivered
      FROM Supplier s
      LEFT JOIN Shipment sh ON s.supplierCode = sh.supplierCode
      LEFT JOIN Delivery d ON sh.shipmentNumber = d.shipmentNumber
      GROUP BY s.supplierCode, s.supplierName
      ORDER BY totalQuantityDelivered DESC
    `);

    res.json({
      success: true,
      data: performance
    });
  } catch (error) {
    console.error('Supplier performance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while generating supplier performance report'
    });
  }
});

module.exports = router;
