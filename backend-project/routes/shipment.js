const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// @route   GET /api/shipments
// @desc    Get all shipments with supplier info
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [shipments] = await pool.query(`
      SELECT s.*, sup.supplierName 
      FROM Shipment s 
      LEFT JOIN Supplier sup ON s.supplierCode = sup.supplierCode 
      ORDER BY s.createdAt DESC
    `);
    res.json({
      success: true,
      count: shipments.length,
      data: shipments
    });
  } catch (error) {
    console.error('Error fetching shipments:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching shipments'
    });
  }
});

// @route   GET /api/shipments/:shipmentNumber
// @desc    Get single shipment
// @access  Private
router.get('/:shipmentNumber', authenticateToken, async (req, res) => {
  try {
    const [shipments] = await pool.query(`
      SELECT s.*, sup.supplierName 
      FROM Shipment s 
      LEFT JOIN Supplier sup ON s.supplierCode = sup.supplierCode 
      WHERE s.shipmentNumber = ?
    `, [req.params.shipmentNumber]);

    if (shipments.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Shipment not found'
      });
    }

    res.json({
      success: true,
      data: shipments[0]
    });
  } catch (error) {
    console.error('Error fetching shipment:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching shipment'
    });
  }
});

// @route   POST /api/shipments
// @desc    Create new shipment
// @access  Private
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { shipmentNumber, shipmentDate, shipmentStatus, destination, supplierCode } = req.body;

    if (!shipmentNumber || !shipmentDate || !destination) {
      return res.status(400).json({
        success: false,
        message: 'Shipment number, date, and destination are required'
      });
    }

    // Check if shipment number exists
    const [existing] = await pool.query(
      'SELECT * FROM Shipment WHERE shipmentNumber = ?',
      [shipmentNumber]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Shipment number already exists'
      });
    }

    // Validate supplier if provided
    if (supplierCode) {
      const [supplier] = await pool.query(
        'SELECT * FROM Supplier WHERE supplierCode = ?',
        [supplierCode]
      );
      if (supplier.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid supplier code'
        });
      }
    }

    const status = shipmentStatus || 'Pending';

    await pool.query(
      'INSERT INTO Shipment (shipmentNumber, shipmentDate, shipmentStatus, destination, supplierCode) VALUES (?, ?, ?, ?, ?)',
      [shipmentNumber, shipmentDate, status, destination, supplierCode || null]
    );

    res.status(201).json({
      success: true,
      message: 'Shipment created successfully',
      data: { shipmentNumber, shipmentDate, shipmentStatus: status, destination, supplierCode }
    });
  } catch (error) {
    console.error('Error creating shipment:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating shipment'
    });
  }
});

// @route   PUT /api/shipments/:shipmentNumber
// @desc    Update shipment
// @access  Private
router.put('/:shipmentNumber', authenticateToken, async (req, res) => {
  try {
    const { shipmentDate, shipmentStatus, destination, supplierCode } = req.body;
    const { shipmentNumber } = req.params;

    const [existing] = await pool.query(
      'SELECT * FROM Shipment WHERE shipmentNumber = ?',
      [shipmentNumber]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Shipment not found'
      });
    }

    await pool.query(
      'UPDATE Shipment SET shipmentDate = ?, shipmentStatus = ?, destination = ?, supplierCode = ? WHERE shipmentNumber = ?',
      [
        shipmentDate || existing[0].shipmentDate,
        shipmentStatus || existing[0].shipmentStatus,
        destination || existing[0].destination,
        supplierCode || existing[0].supplierCode,
        shipmentNumber
      ]
    );

    res.json({
      success: true,
      message: 'Shipment updated successfully'
    });
  } catch (error) {
    console.error('Error updating shipment:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating shipment'
    });
  }
});

// @route   DELETE /api/shipments/:shipmentNumber
// @desc    Delete shipment
// @access  Private
router.delete('/:shipmentNumber', authenticateToken, async (req, res) => {
  try {
    const [existing] = await pool.query(
      'SELECT * FROM Shipment WHERE shipmentNumber = ?',
      [req.params.shipmentNumber]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Shipment not found'
      });
    }

    await pool.query('DELETE FROM Shipment WHERE shipmentNumber = ?', [req.params.shipmentNumber]);

    res.json({
      success: true,
      message: 'Shipment deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting shipment:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting shipment'
    });
  }
});

// @route   GET /api/shipments/report/daily
// @desc    Get daily shipment report
// @access  Private
router.get('/report/daily', authenticateToken, async (req, res) => {
  try {
    const [shipments] = await pool.query(`
      SELECT s.*, sup.supplierName 
      FROM Shipment s 
      LEFT JOIN Supplier sup ON s.supplierCode = sup.supplierCode 
      WHERE DATE(s.createdAt) = CURDATE() 
      ORDER BY s.createdAt DESC
    `);
    res.json({
      success: true,
      reportType: 'daily',
      date: new Date().toISOString().split('T')[0],
      count: shipments.length,
      data: shipments
    });
  } catch (error) {
    console.error('Error generating daily report:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while generating report'
    });
  }
});

// @route   GET /api/shipments/report/weekly
// @desc    Get weekly shipment report
// @access  Private
router.get('/report/weekly', authenticateToken, async (req, res) => {
  try {
    const [shipments] = await pool.query(`
      SELECT s.*, sup.supplierName 
      FROM Shipment s 
      LEFT JOIN Supplier sup ON s.supplierCode = sup.supplierCode 
      WHERE s.createdAt >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) 
      ORDER BY s.createdAt DESC
    `);
    res.json({
      success: true,
      reportType: 'weekly',
      count: shipments.length,
      data: shipments
    });
  } catch (error) {
    console.error('Error generating weekly report:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while generating report'
    });
  }
});

// @route   GET /api/shipments/report/monthly
// @desc    Get monthly shipment report
// @access  Private
router.get('/report/monthly', authenticateToken, async (req, res) => {
  try {
    const [shipments] = await pool.query(`
      SELECT s.*, sup.supplierName 
      FROM Shipment s 
      LEFT JOIN Supplier sup ON s.supplierCode = sup.supplierCode 
      WHERE MONTH(s.createdAt) = MONTH(CURDATE()) AND YEAR(s.createdAt) = YEAR(CURDATE()) 
      ORDER BY s.createdAt DESC
    `);
    res.json({
      success: true,
      reportType: 'monthly',
      month: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }),
      count: shipments.length,
      data: shipments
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
