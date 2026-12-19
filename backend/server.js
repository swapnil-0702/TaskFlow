require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'TaskFlow API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use((error, req, res, next) => {
  const isBadRequest = error.status === 400 || error.name === 'ValidationError' || error.name === 'CastError';
  const statusCode = error.statusCode || (isBadRequest ? 400 : 500);
  const message = statusCode === 400 ? 'Invalid request data' : statusCode === 500 ? 'Internal server error' : error.message;
  res.status(statusCode).json({ success: false, message });
});

if (process.env.MONGO_URI) {
  connectDB();
} else {
  console.warn('MONGO_URI is not set. Starting server without a database connection.');
}

app.listen(port, () => {
  console.log(`TaskFlow API listening on port ${port}`);
});
