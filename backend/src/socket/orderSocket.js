/**
 * Socket.IO Order Event Manager
 *
 * Manages per-order rooms so status updates are private and scoped.
 *
 * Client flow:
 *   1. Client connects to Socket.IO
 *   2. Client emits 'join:order' with { orderId }
 *   3. Server adds client to room named by orderId
 *   4. All 'order:status_updated' events are emitted to that room
 *
 * @param {import('socket.io').Server} io - The Socket.IO server instance
 */
const registerOrderSocket = io => {
  io.on('connection', socket => {
    // eslint-disable-next-line no-console
    console.log(`[Socket] Client connected: ${socket.id}`);

    // Client joins a specific order room to receive that order's updates
    socket.on('join:order', ({ orderId }) => {
      if (!orderId) {
        socket.emit('error', { message: 'orderId is required to join order room' });
        return;
      }
      socket.join(orderId);
      // eslint-disable-next-line no-console
      console.log(`[Socket] Client ${socket.id} joined order room: ${orderId}`);
    });

    // Client can leave a room (e.g., navigating away)
    socket.on('leave:order', ({ orderId }) => {
      socket.leave(orderId);
      // eslint-disable-next-line no-console
      console.log(`[Socket] Client ${socket.id} left order room: ${orderId}`);
    });

    socket.on('disconnect', reason => {
      // eslint-disable-next-line no-console
      console.log(`[Socket] Client disconnected: ${socket.id} — reason: ${reason}`);
    });
  });
};

module.exports = registerOrderSocket;
