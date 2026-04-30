import { useState, useEffect } from "react";
import MessageList from "../components/MessageList";
import MessageInput from "../components/MessageInput";
import { api } from "../services/api";

export default function ChatPage() {
    const [messages, setMessages] = useState([]);
    const [serverStatus, setServerStatus] = useState('checking...');

    // On mount: verify backend is reachable
    useEffect(() => {
        api.get('/health')
            .then((data) => {
                setServerStatus(`connected (uptime: ${data.uptime}s)`);
            })
            .catch(() => {
                setServerStatus('unreachable ❌');
            });
    }, []);

    function handleSend(text) {
        // For now: local only. Phase 2 will send via WebSocket.
        const newMessage = {
            sender: 'You',
            text,
            timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, newMessage]);
    }

    return (
        <div style={styles.page}>
            <div style={styles.container}>

                {/* Header */}
                <div style={styles.header}>
                    <h2 style={styles.title}>💬 Realtime Chat</h2>
                    <span style={styles.status}>
                        Backend: {serverStatus}
                    </span>
                </div>

                {/* Messages */}
                <MessageList messages={messages} />

                {/* Input */}
                <MessageInput onSend={handleSend} />

            </div>
        </div>
    );
}

const styles = {
    page: {
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f5f5f5',
        fontFamily: 'sans-serif',
    },
    container: {
        width: '600px',
        height: '80vh',
        backgroundColor: '#fff',
        borderRadius: '12px',
        boxShadow: '0 4px 24px rgba(0,0,0,0.1)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
    },
    header: {
        padding: '16px 20px',
        borderBottom: '1px solid #eee',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        margin: 0,
        fontSize: '18px',
        fontWeight: '600',
        color: '#333',
    },
    status: {
        fontSize: '12px',
        color: '#666',
        backgroundColor: '#f0f0f0',
        padding: '4px 10px',
        borderRadius: '20px',
    },
};