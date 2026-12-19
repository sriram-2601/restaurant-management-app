const path = require('path');
const express = require('express');
const cors = require('cors');
const passport = require('passport');
const connectDB = require('./config/database');
const { configurePassport, isGoogleOAuthConfigured } = require('./config/passport');

require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(passport.initialize());
configurePassport(passport);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    googleOAuthConfigured: isGoogleOAuthConfigured(),
  });
});

// Routes
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);
app.use('/auth', authRoutes);
app.use('/api/menu', require('./routes/menu'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/admin', require('./routes/admin'));

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
