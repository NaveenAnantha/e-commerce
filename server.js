import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';

// Import middleware
import { corsMiddleware, loggingMiddleware, requestIdMiddleware, rateLimitMiddleware } from './src/middlewares/index.js';
import { errorHandler, notFound } from './src/middlewares/auth.js';

// Import routes
import adminRoutes from './src/routes/adminRoutes.js';
import customerRoutes from './src/routes/customerRoutes.js';
import productRoutes from './src/routes/productRoutes.js';
import storeRoutes from './src/routes/storeRoutes.js';
import cartRoutes from './src/routes/cartRoutes.js';
import orderRoutes from './src/routes/orderRoutes.js';
import paymentRoutes from './src/routes/paymentRoutes.js';
import notificationRoutes from './src/routes/notificationRoutes.js';
import publicRoutes from './src/routes/publicRoutes.js';

// Import database initialization
import { initializeDatabase, createDefaultAdmin } from './src/models/database.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Get __dirname equivalent for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(corsMiddleware);
app.use(loggingMiddleware);
app.use(requestIdMiddleware);
app.use(rateLimitMiddleware);
// Capture raw body for signature verification (webhooks)
app.use(express.json({
  limit: '10mb',
  verify: (req, res, buf) => {
    try {
      req.rawBody = buf;
    } catch (e) {
      // ignore
    }
  }
}));

app.use(express.urlencoded({
  extended: true,
  verify: (req, res, buf) => {
    try {
      req.rawBody = buf;
    } catch (e) {
      // ignore
    }
  }
}));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'E-Commerce API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API Routes
app.use('/api/admin', adminRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api', publicRoutes);

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Initialize database and start server
let server;
let isShuttingDown = false;
const startServer = async () => {
  try {
    await initializeDatabase();

    await createDefaultAdmin();
    server = app.listen(PORT, () => {
      console.log(`🚀 E-Commerce API server running on port ${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/health`);
      console.log(`📚 API Documentation: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

process.on('unhandledRejection', (err, promise) => {
  console.error('Unhandled Promise Rejection:', err);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});
process.on('SIGTERM', () => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log('SIGTERM received. Shutting down gracefully...');
  if (server && typeof server.close === 'function') {
    server.close(() => process.exit(0));
    
    setTimeout(() => process.exit(0), 5000).unref();
  } else {
    process.exit(0);
  }
});

process.on('SIGINT', () => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log('SIGINT received. Shutting down gracefully...');
  if (server && typeof server.close === 'function') {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  } else {
    process.exit(0);
  }
});

startServer();

export default app;


