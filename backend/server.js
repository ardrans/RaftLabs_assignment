/**
 * HTTP Server & Socket.IO Bootstrap
 *
 * This is the entry point for the application.
 * It creates the HTTP server, attaches Socket.IO, and starts listening.
 * It is intentionally separated from app.js to allow Supertest
 * to test routes without opening a real port.
 */

require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');

const app = require('./src/app');
const registerOrderSocket = require('./src/socket/orderSocket');

const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Create HTTP server from Express app
const server = http.createServer(app);

// Attach Socket.IO to the same HTTP server
const io = new Server(server, {
  cors: {
    origin: CLIENT_URL,
    methods: ['GET', 'POST'],
    credentials: true,
  },
  connectionStateRecovery: {
    maxDisconnectionDuration: 2 * 60 * 1000,
    skipMiddlewares: true,
  },
});

// Make `io` accessible in Express controllers via req.app.get('io')
app.set('io', io);

// Register Socket.IO event handlers
registerOrderSocket(io);

// Start listening
server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`
  ┌────────────────────────────────────────┐
  │   🍔 Food Delivery API                 │
  │   Server:   http://localhost:${PORT}       │
  │   Env:      ${process.env.NODE_ENV?.padEnd(10)}            │
  │   DB:       PostgreSQL (Prisma 5)      │
  └────────────────────────────────────────┘
  `);
});

// Graceful shutdown
const gracefulShutdown = signal => {
  // eslint-disable-next-line no-console
  console.log(`\n[Server] ${signal} received. Shutting down gracefully...`);
  server.close(() => {
    // eslint-disable-next-line no-console
    console.log('[Server] HTTP server closed');
    process.exit(0);
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

module.exports = { server, io };
