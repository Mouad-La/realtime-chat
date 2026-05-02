import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

// Create socket instance — does NOT connect immediately
const socket = io(SOCKET_URL, {
    autoConnect: false, // We control when to connect
    reconnection: true, // Auto-reconnect on drop
    reconnectionAttempts: 5,
    reconnectionDelay: 1000, // Wait 1s before retry
});

export default socket;