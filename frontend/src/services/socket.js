import { io } from 'socket.io-client';

// In Docker: VITE_API_URL is empty — connect to same host (Nginx proxies to backend)
// In dev: VITE_API_URL is http://localhost:4000 — connect directly
const SOCKET_URL = import.meta.env.VITE_API_URL || '';

const socket = io(SOCKET_URL, {
  autoConnect: false,
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});

export default socket;