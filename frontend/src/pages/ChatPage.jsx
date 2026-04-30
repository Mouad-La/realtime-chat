import { useState, useEffect, useRef } from "react";
import MessageList from "../components/MessageList";
import MessageInput from "../components/MessageInput";
import { api, messagesApi } from "../services/api";

const POLL_INTERVAL_MS = 3000; // fetch new messages every 3 seconds

export default function ChatPage() {
    const [messages, setMessages] = useState([]);
    const [serverStatus, setServerStatus] = useState('checking...');
    const [error, setError] = useState(null);
    const [sender] = useState('User_' + Math.floor(Math.random() * 1000));
    const pollingRef = useRef(null);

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

    // Fetch messages immediately, then poll every 3 seconds
    // NOTE: This is intentionally naive — WebSockets replace this in Phase 2
    useEffect(() => {
        fetchMessages();

        pollingRef.current = setInterval(fetchMessages, POLL_INTERVAL_MS);

        // Cleanup: stop polling when component unmounts
        return () => clearInterval(pollingRef.current);
    }, []);

    async function fetchMessages() {
        try {
            const response = await messagesApi.getAll();
            setMessages(response.data);
            setError(null);
        } catch (err) {
            setError('Failed to fetch messages. Is the backend running?');
        }        
    }

    async function handleSend(text) {
        try {
            await messagesApi.send(sender, text);
            // Fetch immediately after sending instead of waiting for next poll
            await fetchMessages();
        } catch (err) {
            setError('Failed to send message.');
        }
    }

    return (
        <div style={styles.page}>
            <div style={styles.container}>

                {/* Header */}
                <div style={styles.header}>
                    <div>
                        <h2 style={styles.title}>💬 Realtime Chat</h2>
                        <span style={styles.username}>You are: {sender}</span>
                    </div>
                    <span style={styles.status}>
                        Backend: {serverStatus}
                    </span>
                </div>

                {/* Error banner */}
                {error && (
                    <div style={styles.error}>{error}</div>
                )}

                {/* Messages */}
                <MessageList messages={messages} />

                {/* Input */}
                <MessageInput onSend={handleSend} />

                {/* Polling notice — honest about current limitation */}
                <div style={styles.notice}>
                    ⏱ Polling every {POLL_INTERVAL_MS / 1000}s — WebSockets coming in Phase 2
                </div>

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
    username: {
        fontSize: '12px',
        color: '#888',
        marginTop: '2px',
        display: 'block',
    },
    error: {
        backgroundColor: '#fee2e2',
        color: '#dc2626',
        padding: '8px 16px',
        fontSize: '13px',
        textAlign: 'center',
    },
    notice: {
        padding: '6px',
        textAlign: 'center',
        fontSize: '11px',
        color: '#aaa',
        borderTop: '1px solid #f0f0f0',
        backgroundColor: '#fafafa',
    },
};