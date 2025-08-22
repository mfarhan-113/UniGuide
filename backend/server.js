const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const axios = require('axios');
const { spawn } = require('child_process');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5002;

// Middleware
app.use(cors());
app.use(express.json());

// Database initialization
const { initializeDatabase } = require('./config/database');

// Routes
const universitiesRoutes = require('./routes/universities');
const programsRoutes = require('./routes/programs');
const scholarshipsRoutes = require('./routes/scholarships');
const authRoutes = require('./routes/auth');

// Auth middleware
const authMiddleware = require('./middleware/auth');

// Initialize database
initializeDatabase();

// Use routes
app.use('/api/universities', universitiesRoutes);
app.use('/api/programs', programsRoutes);
app.use('/api/scholarships', scholarshipsRoutes);
app.use('/api/auth', authRoutes);

// Protected chatbot API endpoint - requires authentication
app.post('/api/chatbot', authMiddleware, async (req, res) => {
  try {
    const { query } = req.body;
    
    // Forward request to Python server
    const response = await axios.post('http://localhost:5001/chat', { query });
    
    res.json({
      response: response.data.response,
      recommendations: response.data.recommendations
    });
  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({ 
      error: 'Failed to generate chatbot response',
      details: error.message 
    });
  }
});

// Start Python server
const pythonServer = spawn('python', [path.join(__dirname, 'chatbot_server.py')], {
  stdio: 'inherit'
});

pythonServer.on('error', (error) => {
  console.error('Failed to start Python server:', error);
});

// Start Express server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Handle server shutdown
process.on('SIGINT', () => {
  console.log('Shutting down server...');
  pythonServer.kill();
  process.exit(0);
});

module.exports = app;