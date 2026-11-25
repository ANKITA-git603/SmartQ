import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB, memoryDb } from './config/db.js';
import { populateInitialSeed } from './seed/seedData.js';
import { initSocket } from './services/socketService.js';

import authRoutes from './routes/authRoutes.js';
import branchRoutes from './routes/branchRoutes.js';
import tokenRoutes from './routes/tokenRoutes.js';
import queueRoutes from './routes/queueRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';

dotenv.config();

const app = express();
const server = http.createServer(app);

// Enable Socket.io with CORS for cross-origin local testing
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Database & Seed
await connectDB();
await populateInitialSeed(memoryDb);

// Initialize WebSockets
initSocket(io);

// REST API Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/branches', branchRoutes);
app.use('/api/tokens', tokenRoutes);
app.use('/api/queue', queueRoutes);
app.use('/api/analytics', analyticsRoutes);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    appName: 'SmartQ Backend Service',
    time: new Date().toISOString(),
    isUsingMemoryDb: memoryDb.isUsingMemoryDb,
    tokenCount: memoryDb.tokens.length
  });
});

let PORT = parseInt(process.env.PORT || '5000', 10);

server.listen(PORT, () => {
  console.log(`🚀 SmartQ Backend Server running on http://localhost:${PORT}`);
  console.log(`📡 Socket.io Server active on port ${PORT}`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.warn(`⚠️  Port ${PORT} is in use. Trying port ${PORT + 1}...`);
    server.listen(PORT + 1);
  } else {
    console.error('Server error:', err);
  }
});

