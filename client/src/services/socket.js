import { io } from 'socket.io-client';

let socketInstance = null;

export const getSocket = () => {
  if (!socketInstance) {
    // In Vite dev, backend is at :5000 or proxied
    const socketUrl = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '/';
    socketInstance = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    socketInstance.on('connect', () => {
      console.log('⚡ [Socket.io Client] Connected to real-time server with id:', socketInstance.id);
    });

    socketInstance.on('connect_error', (err) => {
      console.warn('⚠️ [Socket.io Client] Connection notice (will use polling fallback):', err.message);
    });
  }
  return socketInstance;
};
