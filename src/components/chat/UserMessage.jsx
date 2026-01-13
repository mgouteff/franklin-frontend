import React from 'react'

const styles = {
  wrapper: {
    maxWidth: 'calc(100% - 324px)',
    marginBottom: '24px',
  },
  container: {
    display: 'flex',
    justifyContent: 'flex-end',
  },
  bubble: {
    maxWidth: '70%',
    padding: '12px 16px',
    backgroundColor: '#3B7DED',
    color: '#FFFFFF',
    fontSize: '14px',
    lineHeight: '1.5',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    borderRadius: '16px 16px 4px 16px',
  },
}

export default function UserMessage({ content }) {
  return (
    <div style={styles.wrapper}>
      <div style={styles.container}>
        <div style={styles.bubble}>{content}</div>
      </div>
    </div>
  )
}
