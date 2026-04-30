export default function MessageList({messages}) {
    if (messages.length === 0) {
        return (
            <div style={styles.empty}>
                No messages yet. Say something!
            </div>
        );
    }

    return (
        <div style={styles.list}>
            {messages.map((msg, index) => (
                <div key={index} style={styles.message}>
                    <span style={styles.sender}>{msg.sender}: </span>
                    <span style={styles.text}>{msg.text}</span>
                    <span style={styles.time}>
                        {new Date(msg.timestamp).toLocaleTimeString()}
                    </span>
                </div>
            ))}
        </div>
    );
}

const styles = {
    list: {
        flex: 1,
        overflowY: 'auto',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
    },
    empty: {
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#888',
        fontSize: '14px',
    },
    message: {
        padding: '8px 12px',
        backgroundColor: '#f0f0f0',
        borderRadius: '8px',
        fontSize: '14px',
    },
    sender: {
        fontWeight: 'bold',
        color: '#333',
    },
    text: {
        color: '#444',
    },
    time: {
        fontSize: '11px',
        color: '#999',
        marginLeft: '8px',
    },
};