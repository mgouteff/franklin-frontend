import React, { useState } from 'react'

const styles = {
  container: {
    padding: '16px 24px 24px',
    borderTop: '1px solid #E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  inputRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 300px',
    gap: '24px',
  },
  inputColumn: {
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
    backgroundColor: '#3B7DED',
    color: '#FFFFFF',
    fontSize: '14px',
    fontWeight: '500',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
  },
  sendButtonHover: {
    backgroundColor: '#2E6AD6',
  },
  sendButtonDisabled: {
    backgroundColor: '#A0C4F1',
    cursor: 'not-allowed',
  },
}

export default function MessageInput({ onSend, disabled }) {
  const [value, setValue] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [buttonHovered, setButtonHovered] = useState(false)

  const trimmedValue = value.trim()
  const canSend = trimmedValue.length > 0 && !disabled

  const handleSubmit = () => {
    if (!canSend) return
    onSend(trimmedValue)
    setValue('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const getButtonStyle = () => {
    if (!canSend) return { ...styles.sendButton, ...styles.sendButtonDisabled }
    if (buttonHovered) return { ...styles.sendButton, ...styles.sendButtonHover }
    return styles.sendButton
  }

  return (
    <div style={styles.container}>
      <div style={styles.inputRow}>
        <div style={styles.inputColumn}>
          <input
            type="text"
            placeholder="Ask a question..."
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            disabled={disabled}
            style={{
              ...styles.input,
              ...(isFocused ? styles.inputFocused : {}),
            }}
          />
          <button
            style={getButtonStyle()}
            onClick={handleSubmit}
            onMouseEnter={() => setButtonHovered(true)}
            onMouseLeave={() => setButtonHovered(false)}
            disabled={!canSend}
          >
            Send
          </button>
        </div>
        <div />
      </div>
    </div>
  )
}
