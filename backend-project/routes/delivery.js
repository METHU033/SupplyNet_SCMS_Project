const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// @route   GET /api/deliveries
// @desc    Get all deliveries with shipment info
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [deliveries] = await pool.query(`
      SELECT d.*, s.shipmentDate, s.destination, s.shipmentStatus as shipmentStatusInfo
      FROM Delivery d 
      LEFT JOIN Shipment s ON d.shipmentNumber = s.shipmentNumber 
      ORDER BY d.createdAt DESC
    `);
    res.json({
      success: true,
      count: deliveries.length,
      data: deliveries
    });
  } catch (error) {
    console.error('Error fetching deliveries:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching deliveries'
    });
  }
});

// @route   GET /api/deliveries/:deliveryCode
// @desc    Get single delivery
// @access  Private
router.get('/:deliveryCode', authenticateToken, async (req, res) => {
  try {
    const [deliveries] = await pool.query(`
      SELECT d.*, s.shipmentDate, s.destination 
      FROM Delivery d 
      LEFT JOIN Shipment s ON d.shipmentNumber = s.shipmentNumber 
      WHERE d.deliveryCode = ?
    `, [req.params.deliveryCode]);

    if (deliveries.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Delivery not found'
      });
    }

    res.json({
      success: true,
      data: deliveries[0]
    });
  } catch (error) {
    console.error('Error fetching delivery:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching delivery'
    });
  }
});

// @route   POST /api/deliveries
// @desc    Create new delivery
// @access  Private
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { deliveryCode, deliveryDate, quantityDelivered, deliveryStatus, shipmentNumber } = req.body;

    if (!deliveryCode || !deliveryDate || !quantityDelivered) {
      return res.status(400).json({
        success: false,
        message: 'Delivery code, date, and quantity are required'
      });
    }

    // Check if delivery code exists
    const [existing] = await pool.query(
      'SELECT * FROM Delivery WHERE deliveryCode = ?',
      [deliveryCode]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Delivery code already exists'
      });
    }

    // Validate shipment if provided
    if (shipmentNumber) {
      const [shipment] = await pool.query(
        'SELECT * FROM Shipment WHERE shipmentNumber = ?',
        [shipmentNumber]
      );
      if (shipment.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid shipment number'
        });
      }
    }

    const status = deliveryStatus || 'Pending';

    await pool.query(
      'INSERT INTO Delivery (deliveryCode, deliveryDate, quantityDelivered, deliveryStatus, shipmentNumber) VALUES (?, ?, ?, ?, ?)',
      [deliveryCode, deliveryDate, quantityDelivered, status, shipmentNumber || null]
    );

    res.status(201).json({
      success: true,
      message: 'Delivery created successfully',
      data: { deliveryCode, deliveryDate, quantityDelivered, deliveryStatus: status, shipmentNumber }
    });
  } catch (error) {
    console.error('Error creating delivery:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating delivery'
    });
  }
});

// @route   PUT /api/deliveries/:deliveryCode
// @desc    Update delivery
// @access  Private
router.put('/:deliveryCode', authenticateToken, async (req, res) => {
  try {
    const { deliveryDate, quantityDelivered, deliveryStatus, shipmentNumber } = req.body;
    const { deliveryCode } = req.params;

    const [existing] = await pool.query(
      'SELECT * FROM Delivery WHERE deliveryCode = ?',
      [deliveryCode]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Delivery not found'
      });
    }

    await pool.query(
      'UPDATE Delivery SET deliveryDate = ?, quantityDelivered = ?, deliveryStatus = ?, shipmentNumber = ? WHERE deliveryCode = ?',
      [
        deliveryDate || existing[0].deliveryDate,
        quantityDelivered || existing[0].quantityDelivered,
        deliveryStatus || existing[0].deliveryStatus,
        shipmentNumber || existing[0].shipmentNumber,
        deliveryCode
      ]
    );

    res.json({
      success: true,
      message: 'Delivery updated successfully'
    });
  } catch (error) {
    console.error('Error updating delivery:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating delivery'
    });
  }
});

// @route   DELETE /api/deliveries/:deliveryCode
// @desc    Delete delivery
// @access  Private
router.delete('/:deliveryCode', authenticateToken, async (req, res) => {
  try {
    const [existing] = await pool.query(
      'SELECT * FROM Delivery WHERE deliveryCode = ?',
      [req.params.deliveryCode]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Delivery not found'
      });
    }

    await pool.query('DELETE FROM Delivery WHERE deliveryCode = ?', [req.params.deliveryCode]);

    res.json({
      success: true,
      message: 'Delivery deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting delivery:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting delivery'
    });
  }
});

// @route   GET /api/deliveries/report/daily
// @desc    Get daily delivery report
// @access  Private
router.get('/report/daily', authenticateToken, async (req, res) => {
  try {
    const [deliveries] = await pool.query(`
      SELECT d.*, s.destination 
      FROM Delivery d 
      LEFT JOIN Shipment s ON d.shipmentNumber = s.shipmentNumber 
      WHERE DATE(d.createdAt) = CURDATE() 
      ORDER BY d.createdAt DESC
    `);
    const [summary] = await pool.query(`
      SELECT SUM(quantityDelivered) as totalQuantity, COUNT(*) as totalDeliveries 
      FROM Delivery WHERE DATE(createdAt) = CURDATE()
    `);
    res.json({
      success: true,
      reportType: 'daily',
      date: new Date().toISOString().split('T')[0],
      count: deliveries.length,
      summary: summary[0],
      data: deliveries
    });
  } catch (error) {
    console.error('Error generating daily report:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while generating report'
    });
  }
});

// @route   GET /api/deliveries/report/weekly
// @desc    Get weekly delivery report
// @access  Private
router.get('/report/weekly', authenticateToken, async (req, res) => {
  try {
    const [deliveries] = await pool.query(`
      SELECT d.*, s.destination 
      FROM Delivery d 
      LEFT JOIN Shipment s ON d.shipmentNumber = s.shipmentNumber 
      WHERE d.createdAt >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) 
      ORDER BY d.createdAt DESC
    `);
    const [summary] = await pool.query(`
      SELECT SUM(quantityDelivered) as totalQuantity, COUNT(*) as totalDeliveries 
      FROM Delivery WHERE createdAt >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
    `);
    res.json({
      success: true,
      reportType: 'weekly',
      count: deliveries.length,
      summary: summary[0],
      data: deliveries
    });
  } catch (error) {
    console.error('Error generating weekly report:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while generating report'
    });
  }
});

// @route   GET /api/deliveries/report/monthly
// @desc    Get monthly delivery report
// @access  Private
router.get('/report/monthly', authenticateToken, async (req, res) => {
  try {
    const [deliveries] = await pool.query(`
      SELECT d.*, s.destination 
      FROM Delivery d 
      LEFT JOIN Shipment s ON d.shipmentNumber = s.shipmentNumber 
      WHERE MONTH(d.createdAt) = MONTH(CURDATE()) AND YEAR(d.createdAt) = YEAR(CURDATE()) 
      ORDER BY d.createdAt DESC
    `);
    const [summary] = await pool.query(`
      SELECT SUM(quantityDelivered) as totalQuantity, COUNT(*) as totalDeliveries 
      FROM Delivery WHERE MONTH(createdAt) = MONTH(CURDATE()) AND YEAR(createdAt) = YEAR(CURDATE())
    `);
    res.json({
      success: true,
      reportType: 'monthly',
      month: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }),
      count: deliveries.length,
      summary: summary[0],
      data: deliveries
    });
  } catch (error) {
    console.error('Error generating monthly report:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while generating report'
    });
  }
});

module.exports = router;
