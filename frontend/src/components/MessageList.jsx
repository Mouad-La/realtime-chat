export default function MessageList({ messages, currentSender }) {
  if (messages.length === 0) {
    return <div style={styles.empty}>No messages yet. Say something!</div>;
  }

  return (
    <div style={styles.list}>
      {messages.map((msg) => {
        const isOwn = msg.sender === currentSender;
        return (
          <div
            key={msg.id}
            style={{
              ...styles.row,
              justifyContent: isOwn ? 'flex-end' : 'flex-start',
            }}
          >
            <div style={{
              ...styles.bubble,
              backgroundColor: isOwn ? '#4f46e5' : '#f3f4f6',
              color: isOwn ? '#fff' : '#111',
            }}>
              {!isOwn && (
                <div style={styles.sender}>{msg.sender}</div>
              )}
              <div>{msg.text}</div>
              <div style={{
                ...styles.time,
                color: isOwn ? 'rgba(255,255,255,0.7)' : '#9ca3af',
              }}>
                {new Date(msg.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </div>
        );
      })}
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
    color: '#9ca3af',
    fontSize: '14px',
  },
  row: {
    display: 'flex',
    width: '100%',
  },
  bubble: {
    maxWidth: '70%',
    padding: '10px 14px',
    borderRadius: '12px',
    fontSize: '14px',
    lineHeight: '1.4',
  },
  sender: {
    fontSize: '11px',
    fontWeight: '600',
    marginBottom: '4px',
    color: '#6b7280',
  },
  time: {
    fontSize: '10px',
    marginTop: '4px',
    textAlign: 'right',
  },
};