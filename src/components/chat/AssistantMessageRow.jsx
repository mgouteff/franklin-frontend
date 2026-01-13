import React from 'react'
import AssistantAnswer from './AssistantAnswer'
import AssistantSources from './AssistantSources'

const styles = {
  row: {
    display: 'grid',
    gridTemplateColumns: '1fr 300px',
    gap: '24px',
    marginBottom: '32px',
    alignItems: 'flex-start',
  },
}

export default function AssistantMessageRow({ content, sources }) {
  return (
    <div style={styles.row}>
      <AssistantAnswer content={content} />
      <AssistantSources sources={sources} />
    </div>
  )
}
