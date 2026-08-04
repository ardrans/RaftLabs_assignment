import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useCart } from './useCart';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

/**
 * Connects to Socket.IO and listens for real-time order status updates.
 *
 * - Joins the per-order room on connect (so only events for this order arrive)
 * - Disconnects cleanly on component unmount
 * - Returns the latest status and connection state
 * - Clears the active order from context/Navbar when status reaches DELIVERED
 *
 * @param {string|null} orderId - The order ID to track
 * @param {string}      initialStatus - The status fetched from the REST API (seed value)
 */
export function useOrderStatus(orderId, initialStatus = null) {
  const [status, setStatus] = useState(initialStatus);
  const [connected, setConnected] = useState(false);
  const { clearActiveOrder } = useCart();
  const socketRef = useRef(null);

  // Update status if initialStatus changes (e.g. after API fetch resolves)
  useEffect(() => {
    if (initialStatus) {
      setStatus(initialStatus);
      if (initialStatus === 'DELIVERED') {
        clearActiveOrder();
      }
    }
  }, [initialStatus, clearActiveOrder]);

  useEffect(() => {
    if (!orderId) return;

    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      socket.emit('join:order', { orderId });
    });

    socket.on('order:status_updated', ({ status: newStatus }) => {
      setStatus(newStatus);
      if (newStatus === 'DELIVERED') {
        clearActiveOrder();
      }
    });

    socket.on('connect_error', () => {
      setConnected(false);
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    return () => {
      socket.emit('leave:order', { orderId });
      socket.disconnect();
      socketRef.current = null;
    };
  }, [orderId, clearActiveOrder]);

  return { status, connected };
}

