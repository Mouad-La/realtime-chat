import { useEffect, useState, useCallback } from "react";
import socket from "../services/socket";

export function useSocket(sender) {
    const [messages, setMessages] = useState([]);
    const [connected, setConnected] = useState(false);
    const [typingUsers, setTypingUsers] = useState([]);
    const [systemMessages, setSystemMessages] = useState([]);

    useEffect(() => {
        // Connect when hook mounts
        socket.connect();

        // --- Connection events ---
        socket.on('connect', () => {
            console.log('Socket connected:', socket.id);
            setConnected(true);
        });

        socket.on('disconnect', (reason) => {
            console.log('Socket disconnected:', reason);
            setConnected(false);
        });

        socket.on('connect_error', (err) => {
            console.error('Connection error:', err.message);
            setConnected(false);
        });

        // --- Chat events ---

        // Receive full history on first connect
        socket.on('history', (history) => {
            setMessages(history);
        });

        // Receive new messages in real time
        socket.on('message', (message) => {
            setMessages((prev) => [...prev, message]);
        });

        // System notifications (join/leave)
        socket.on('system', (msg) => {
            setSystemMessages((prev) => [...prev, msg]);
            // Auto-clear after 3 seconds
            setTimeout(() => {
                setSystemMessages((prev) => prev.slice(1));
            }, 3000);
        });

        //Typing indicator
        socket.on('typing', ({sender: typingSender}) => {
            setTypingUsers((prev) => prev.includes(typingSender) ? prev : [...prev, typingSender]);
            // Clear after 2 seconds of no typing event
            setTimeout(() => {
                setTypingUsers((prev) => prev.filter((u) => u !== typingSender));
            }, 2000);
        });

        // Cleanup : disconnect and remove all listeners on unmount
        return () => {
            socket.off('connect');
            socket.off('disconnect');
            socket.off('connect_error');
            socket.off('history');
            socket.off('message');
            socket.off('system');
            socket.off('typing');
            socket.disconnect();
        };
    }, []); // Run once on mount

    // Send a message
    const sendMessage = useCallback((text) => {
        if (!socket.connected) return;
        socket.emit('message', {sender, text});
    }, [sender]);

    // Emit typing event
    const sendTyping = useCallback(() => {
        if (!socket.connected) return;
        socket.emit('typing', {sender});
    }, [sender]);

    return {
        messages,
        connected,
        typingUsers,
        systemMessages,
        sendMessage,
        sendTyping,
    };
}