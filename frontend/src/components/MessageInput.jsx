import { useState } from "react";

export default function MessageInput({onSend, onTyping, disabled}) {
    const [text, setText] = useState('');

    function handleChange(e) {
        setText(e.target.value);
        onTyping?.(); // Notify parent that user is typing
    }

    function handleSend() {
        if (!text.trim()) return;
        onSend(text.trim());
        setText('');
    }

    function handleKeyDown(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    }

    return (
        <div style={styles.container}>
            <input 
                style={styles.input}
                type="text"
                placeholder="Type a message... (Enter to send)"
                value={text}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                disabled={disabled}
            />
            <button
                style={{
                    ...styles.button,
                    opacity: disabled || !text.trim() ? 0.5 : 1,
                    cursor: disabled || !text.trim() ? 'not-allowed' : 'pointer',
                }}
                onClick={handleSend}
                disabled={disabled || !text.trim()}
            >
                Send
            </button>
        </div>
    );
}

const styles = {
    container: {
        display: 'flex',
        padding: '16px',
        gap: '8px',
        borderTop: '1px solid #ddd',
        backgroundColor: '#fff',
    },
    input: {
        flex: 1,
        padding: '10px 14px',
        borderRadius: '8px',
        border: '1px solid #ccc',
        fontSize: '14px',
        outline: 'none',
    },
    button: {
        padding: '10px 20px',
        backgroundColor: '#4f46e5',
        color: '#fff',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        cursor: 'pointer',
        transition: 'opacity 0.2s',
    },
};