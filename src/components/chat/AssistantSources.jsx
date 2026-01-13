import React from 'react'
import SourceItem from './SourceItem'

const styles = {
  container: {
    backgroundColor: '#FAFBFC',
    borderRadius: '12px',
    border: '1px solid #E2E8F0',
    padding: '16px',
  },
  heading: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '12px',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  list: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
  },
}

export default function AssistantSources({ sources }) {
  if (!sources || sources.length === 0) {
    return null
  }

  return (
    <div style={styles.container}>
      <h4 style={styles.heading}>Sources</h4>
      <ul style={styles.list}>
        {sources.map((source, index) => (
          <SourceItem key={source.id} source={source} isLast={index === sources.length - 1} />
        ))}
      </ul>
    </div>
  )
}
