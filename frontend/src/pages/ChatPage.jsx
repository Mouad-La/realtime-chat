import { useState, useEffect, useRef } from "react";
import MessageList from "../components/MessageList";
import MessageInput from "../components/MessageInput";
import { useSocket } from "../hooks/useSocket";

export default function ChatPage() {
    const [sender] = useState('User_' + Math.floor(Math.random() * 1000));
    const bottomRef = useRef(null);

    const {
        messages,
        connected,
        typingUsers,
        systemMessages,
        sendMessage,
        sendTyping,
    } = useSocket(sender);

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        bottomRef.current?.scrollIntoView({behavior: 'smooth'});
    }, [messages]);

    return (
        <div style={styles.page}>
            <div style={styles.container}>

                {/* Header */}
                <div style={styles.header}>
                    <div>
                        <h2 style={styles.title}>💬 Realtime Chat</h2>
                        <span style={styles.username}>You are: {sender}</span>
                    </div>
                    <div style={{
                        ...styles.statusBadge,
                        backgroundColor: connected ? '#dcfce7' : '#fee2e2',
                        color: connected ? '#16a34a' : '#dc2626',
                    }}>
                        {connected ? '🟢 Connected' : '🔴 Disconnected'}
                    </div>
                </div>

                {/* System notifications (join/leave) */}
                {systemMessages.map((msg, i) => (
                    <div key={i} style={styles.systemMsg}>
                        ℹ️ {msg.text}
                    </div>
                ))}

                {/* Messages */}
                <MessageList messages={messages} currentSender={sender} />

                {/* Scroll anchor */}
                <div ref={bottomRef} />

                {/* Typing indicator */}
                <div style={styles.typing}>
                    {typingUsers.length > 0 && (
                        <span>{typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...</span>
                    )}
                </div>

                {/* Input */}
                <MessageInput onSend={sendMessage} onTyping={sendTyping} disabled={!connected} />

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
        height: '85vh',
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
    username: {
        fontSize: '12px',
        color: '#888',
        marginTop: '2px',
        display: 'block',
    },
    statusBadge: {
        fontSize: '12px',
        padding: '4px 12px',
        borderRadius: '20px',
        fontWeight: '500',
    },
    systemMsg: {
        textAlign: 'center',
        fontSize: '12px',
        color: '#6b7280',
        backgroundColor: '#f9fafb',
        padding: '4px',
        borderBottom: '1px solid #f3f4f6',
    },
    typing: {
        height: '20px',
        padding: '0 16px',
        fontSize: '12px',
        color: '#9ca3af',
        fontStyle: 'italic',
        },
};