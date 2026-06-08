const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// @route   GET /api/suppliers
// @desc    Get all suppliers
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [suppliers] = await pool.query('SELECT * FROM Supplier ORDER BY createdAt DESC');
    res.json({
      success: true,
      count: suppliers.length,
      data: suppliers
    });
  } catch (error) {
    console.error('Error fetching suppliers:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching suppliers'
    });
  }
});

// @route   GET /api/suppliers/:supplierCode
// @desc    Get single supplier by code
// @access  Private
router.get('/:supplierCode', authenticateToken, async (req, res) => {
  try {
    const [suppliers] = await pool.query(
      'SELECT * FROM Supplier WHERE supplierCode = ?',
      [req.params.supplierCode]
    );

    if (suppliers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Supplier not found'
      });
    }

    res.json({
      success: true,
      data: suppliers[0]
    });
  } catch (error) {
    console.error('Error fetching supplier:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching supplier'
    });
  }
});

// @route   POST /api/suppliers
// @desc    Create new supplier
// @access  Private
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { supplierCode, supplierName, telephone, address, email } = req.body;

    // Validation
    if (!supplierCode || !supplierName || !telephone || !address || !email) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    // Check if supplier code already exists
    const [existing] = await pool.query(
      'SELECT * FROM Supplier WHERE supplierCode = ?',
      [supplierCode]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Supplier code already exists'
      });
    }

    const [result] = await pool.query(
      'INSERT INTO Supplier (supplierCode, supplierName, telephone, address, email) VALUES (?, ?, ?, ?, ?)',
      [supplierCode, supplierName, telephone, address, email]
    );

    res.status(201).json({
      success: true,
      message: 'Supplier created successfully',
      data: { supplierCode, supplierName, telephone, address, email }
    });
  } catch (error) {
    console.error('Error creating supplier:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating supplier'
    });
  }
});

// @route   GET /api/suppliers/report/daily
// @desc    Get daily supplier report
// @access  Private
router.get('/report/daily', authenticateToken, async (req, res) => {
  try {
    const [suppliers] = await pool.query(
      'SELECT * FROM Supplier WHERE DATE(createdAt) = CURDATE() ORDER BY createdAt DESC'
    );
    res.json({
      success: true,
      reportType: 'daily',
      date: new Date().toISOString().split('T')[0],
      count: suppliers.length,
      data: suppliers
    });
  } catch (error) {
    console.error('Error generating daily report:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while generating report'
    });
  }
});

// @route   GET /api/suppliers/report/weekly
// @desc    Get weekly supplier report
// @access  Private
router.get('/report/weekly', authenticateToken, async (req, res) => {
  try {
    const [suppliers] = await pool.query(
      'SELECT * FROM Supplier WHERE createdAt >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) ORDER BY createdAt DESC'
    );
    res.json({
      success: true,
      reportType: 'weekly',
      count: suppliers.length,
      data: suppliers
    });
  } catch (error) {
    console.error('Error generating weekly report:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while generating report'
    });
  }
});

// @route   GET /api/suppliers/report/monthly
// @desc    Get monthly supplier report
// @access  Private
router.get('/report/monthly', authenticateToken, async (req, res) => {
  try {
    const [suppliers] = await pool.query(
      'SELECT * FROM Supplier WHERE MONTH(createdAt) = MONTH(CURDATE()) AND YEAR(createdAt) = YEAR(CURDATE()) ORDER BY createdAt DESC'
    );
    res.json({
      success: true,
      reportType: 'monthly',
      month: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }),
      count: suppliers.length,
      data: suppliers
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
