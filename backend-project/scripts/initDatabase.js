const mysql = require('mysql2/promise');
require('dotenv').config();

const initDatabase = async () => {
  try {
    // Create connection without database
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });

    // Create database
    await connection.query(`CREATE DATABASE IF NOT EXISTS SCMS CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log('✅ Database SCMS created or already exists');

    // Use database
    await connection.query(`USE SCMS`);

    // Create Supplier table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS Supplier (
        supplierCode VARCHAR(20) PRIMARY KEY,
        supplierName VARCHAR(100) NOT NULL,
        telephone VARCHAR(20) NOT NULL,
        address VARCHAR(200) NOT NULL,
        email VARCHAR(100) NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Supplier table created');

    // Create Shipment table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS Shipment (
        shipmentNumber VARCHAR(20) PRIMARY KEY,
        shipmentDate DATE NOT NULL,
        shipmentStatus ENUM('Pending', 'In Transit', 'Delivered', 'Cancelled') DEFAULT 'Pending',
        destination VARCHAR(200) NOT NULL,
        supplierCode VARCHAR(20),
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (supplierCode) REFERENCES Supplier(supplierCode) ON DELETE SET NULL ON UPDATE CASCADE
      )
    `);
    console.log('✅ Shipment table created');

    // Create Delivery table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS Delivery (
        deliveryCode VARCHAR(20) PRIMARY KEY,
        deliveryDate DATE NOT NULL,
        quantityDelivered INT NOT NULL,
        deliveryStatus ENUM('Pending', 'In Progress', 'Completed', 'Failed') DEFAULT 'Pending',
        shipmentNumber VARCHAR(20),
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (shipmentNumber) REFERENCES Shipment(shipmentNumber) ON DELETE SET NULL ON UPDATE CASCADE
      )
    `);
    console.log('✅ Delivery table created');

    // Create Users table for authentication
    await connection.query(`
      CREATE TABLE IF NOT EXISTS Users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        fullName VARCHAR(100),
        role ENUM('admin', 'procurement_officer') DEFAULT 'procurement_officer',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Users table created');

    // Insert default admin user (password: admin123)
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('admin123', 10);

    await connection.query(`
      INSERT IGNORE INTO Users (username, password, fullName, role) 
      VALUES ('admin', ?, 'System Administrator', 'admin')
    `, [hashedPassword]);

    // Insert default procurement officer (password: officer123)
    const officerPassword = await bcrypt.hash('officer123', 10);
    await connection.query(`
      INSERT IGNORE INTO Users (username, password, fullName, role) 
      VALUES ('officer', ?, 'Procurement Officer', 'procurement_officer')
    `, [officerPassword]);

    console.log('✅ Default users created');
    console.log('   - Username: admin, Password: admin123');
    console.log('   - Username: officer, Password: officer123');

    await connection.end();
    console.log('\n🎉 Database initialization completed successfully!');

  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    process.exit(1);
  }
};

initDatabase();
