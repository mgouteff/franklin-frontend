import React from 'react'

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'flex-start',
  },
  bubble: {
    padding: '16px',
    backgroundColor: '#F7F8FA',
    color: '#1A1A2E',
    fontSize: '14px',
    lineHeight: '1.6',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    borderRadius: '4px 16px 16px 16px',
    border: '1px solid #E2E8F0',
  },
}

export default function AssistantAnswer({ content }) {
  return (
    <div style={styles.container}>
      <div style={styles.bubble}>{content}</div>
    </div>
  )
}
