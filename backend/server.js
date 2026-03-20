require('dotenv').config();
const express = require('express');
const cors = require('cors');
const session = require('express-session');

// Import routes
const authRoutes = require('./routes/auth');
const designsRoutes = require('./routes/designs');
const templatesRoutes = require('./routes/templates');
const autofillRoutes = require('./routes/autofill');
const exportsRoutes = require('./routes/exports');
const foldersRoutes = require('./routes/folders');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:8080',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'canva-poc-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Routes
app.use('/auth', authRoutes);
app.use('/api/designs', designsRoutes);
app.use('/api/templates', templatesRoutes);
app.use('/api/autofill', autofillRoutes);
app.use('/api/exports', exportsRoutes);
app.use('/api/folders', foldersRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Canva POC Backend is running' });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Canva POC API',
    version: '1.0.0',
    endpoints: {
      auth: {
        login: 'GET /auth/login',
        callback: 'GET /auth/callback',
        status: 'GET /auth/status',
        logout: 'POST /auth/logout',
        refresh: 'POST /auth/refresh'
      },
      designs: {
        list: 'GET /api/designs',
        get: 'GET /api/designs/:id',
        create: 'POST /api/designs'
      },
      templates: {
        list: 'GET /api/templates',
        get: 'GET /api/templates/:id',
        dataset: 'GET /api/templates/:id/dataset'
      },
      autofill: {
        create: 'POST /api/autofill',
        status: 'GET /api/autofill/:id'
      },
      exports: {
        create: 'POST /api/exports',
        status: 'GET /api/exports/:id'
      },
      folders: {
        list: 'GET /api/folders',
        get: 'GET /api/folders/:id'
      }
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Canva POC Backend Server running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`📍 API docs: http://localhost:${PORT}/\n`);

  // Check for required environment variables
  if (!process.env.CANVA_CLIENT_ID || !process.env.CANVA_CLIENT_SECRET) {
    console.warn('⚠️  WARNING: CANVA_CLIENT_ID and CANVA_CLIENT_SECRET are not set!');
    console.warn('   Please create a .env file with your Canva API credentials.\n');
  }
});

module.exports = app;
