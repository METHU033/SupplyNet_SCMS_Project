const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const { testConnection } = require('./config/database');

// Import routes
const authRoutes = require('./routes/auth');
const supplierRoutes = require('./routes/supplier');
const shipmentRoutes = require('./routes/shipment');
const deliveryRoutes = require('./routes/delivery');
const reportRoutes = require('./routes/reports');

const app = express();
const PORT = process.env.PORT || 5000;

// CORS - Allow all origins in development
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// Handle preflight requests
app.options('*', cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Test database connection on startup
testConnection();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/deliveries', deliveryRoutes);
app.use('/api/reports', reportRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'SupplyNet SCMS API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to SupplyNet SCMS API',
    endpoints: {
      auth: '/api/auth',
      suppliers: '/api/suppliers',
      shipments: '/api/shipments',
      deliveries: '/api/deliveries',
      reports: '/api/reports',
      health: '/api/health'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 SupplyNet SCMS Server running on port ${PORT}`);
  console.log(`📡 API URL: http://localhost:${PORT}/api`);
  console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`\n📋 Available Endpoints:`);
  console.log(`   POST   /api/auth/login          - User login`);
  console.log(`   GET    /api/suppliers           - List all suppliers`);
  console.log(`   POST   /api/suppliers           - Create supplier`);
  console.log(`   GET    /api/shipments           - List all shipments`);
  console.log(`   POST   /api/shipments           - Create shipment`);
  console.log(`   PUT    /api/shipments/:id       - Update shipment`);
  console.log(`   DELETE /api/shipments/:id       - Delete shipment`);
  console.log(`   GET    /api/deliveries          - List all deliveries`);
  console.log(`   POST   /api/deliveries          - Create delivery`);
  console.log(`   PUT    /api/deliveries/:id      - Update delivery`);
  console.log(`   DELETE /api/deliveries/:id      - Delete delivery`);
  console.log(`   GET    /api/reports/dashboard   - Dashboard statistics`);
  console.log(`\n✨ Server ready for connections!\n`);
});

module.exports = app;
