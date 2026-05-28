const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');
require('dotenv').config();
const http = require("http");

const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');
const { authenticateToken, authorizeRole } = require('./middlewares/authMiddleware');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());

// Serve Swagger UI Dashboard
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Proxy endpoints for microservices
app.use('/auth', createProxyMiddleware({ target: (process.env.AUTH_SERVICE_URL || 'http://localhost:3001') + '/auth', changeOrigin: true }));

// Public Platform Settings (Read-Only Proxy to Admin GET)
app.use('/platform/settings', createProxyMiddleware({ 
  target: (process.env.ADMIN_SERVICE_URL || 'http://localhost:3003') + '/admin/settings', 
  changeOrigin: true
}));

// Protect User Routes (Requires any valid login)
app.use('/users', authenticateToken, createProxyMiddleware({ 
  target: (process.env.USER_SERVICE_URL || 'http://localhost:3002') + '/users', 
  changeOrigin: true
}));

// Admin User Management CRUD API (Proxy to auth-service /admin-users)
app.use('/admin/users', authenticateToken, authorizeRole('admin'), createProxyMiddleware({ 
  target: (process.env.AUTH_SERVICE_URL || 'http://localhost:3001') + '/admin-users', 
  changeOrigin: true
}));

// Protect Admin Routes (Requires 'admin' role)
app.use('/admin', authenticateToken, authorizeRole('admin'), createProxyMiddleware({ 
  target: (process.env.ADMIN_SERVICE_URL || 'http://localhost:3003') + '/admin', 
  changeOrigin: true
}));

app.get('/', (req, res) => {
  res.send('API Gateway is running. Visit /api-docs for full documentation.');
});

// Handle undefined routes (404)
app.use((req, res, next) => {
  res.status(404).json({ success: false, message: `Gateway Route ${req.originalUrl} not found` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Gateway Error: ', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Gateway Internal Server Error'
  });
});

const server = http.createServer(app);
server.listen(port, () => {
  console.log(`API Gateway is running on port ${port}`);
});
