const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { errorHandler, notFound } = require('./middlewares/errorMiddleware');
const setupSwagger = require('./swagger');
const authRoutes = require('./routes/authRoutes');
const businessRoutes = require('./routes/businessRoutes');
const campaignRoutes = require('./routes/campaignRoutes');
const referralRoutes = require('./routes/referralRoutes');
const { handleRedirect } = require('./controllers/referralController');

const app = express();

// Security Middleware
app.use(helmet());
app.use(cors());

// Rate Limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000,
  max: parseInt(process.env.RATE_LIMIT_MAX) || 100,
  message: 'Too many requests from this IP, please try again after 15 minutes',
});
app.use('/api/', limiter);

// Built-in Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger Documentation
setupSwagger(app);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/business', businessRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/referrals', referralRoutes);

// Referral Redirect Route
app.get('/r/:code', handleRedirect);

// Base Route
/**
 * @openapi
 * /:
 *   get:
 *     description: Welcome message for the API
 *     responses:
 *       200:
 *         description: Success
 */
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to the Viral Sharing Platform API',
  });
});

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

module.exports = app;
