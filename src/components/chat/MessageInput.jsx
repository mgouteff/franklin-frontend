import React, { useState } from 'react'

const styles = {
  container: {
    padding: '16px 24px 24px',
    borderTop: '1px solid #E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  inputRow: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    height: '48px',
    padding: '0 16px',
    fontSize: '14px',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    color: '#1A1A2E',
    backgroundColor: '#FAFBFC',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    outline: 'none',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
  },
  inputFocused: {
    borderColor: '#3B7DED',
    boxShadow: '0 0 0 3px rgba(59, 125, 237, 0.12)',
  },
  sendButton: {
    height: '48px',
    padding: '0 24px',
    backgroundColor: '#A0C4F1', // Disabled state color
    color: '#FFFFFF',
    fontSize: '14px',
    fontWeight: '500',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    border: 'none',
    borderRadius: '8px',
    cursor: 'not-allowed',
    opacity: 0.7,
  },
}

export default function MessageInput() {
  const [isFocused, setIsFocused] = useState(false)

  return (
    <div style={styles.container}>
      <div style={styles.inputRow}>
        <input
          type="text"
          placeholder="Ask a question..."
          style={{
            ...styles.input,
            ...(isFocused ? styles.inputFocused : {}),
          }}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled
        />
        <button style={styles.sendButton} disabled>
          Send
        </button>
      </div>
    </div>
  )
}
