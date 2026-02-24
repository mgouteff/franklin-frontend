import React from 'react'
import AssistantAnswer from './AssistantAnswer'
import AssistantSources from './AssistantSources'
import LdoAnswer from './LdoAnswer'

const styles = {
  row: {
    display: 'grid',
    gridTemplateColumns: '1fr 300px',
    gap: '24px',
    marginBottom: '32px',
    alignItems: 'flex-start',
  },
}

export default function AssistantMessageRow({ content, sources, ux }) {
  const isLdoResponse = ux && ux.direct_answer

  return (
    <div style={styles.row}>
      {isLdoResponse ? (
        <LdoAnswer ux={ux} />
      ) : (
        <AssistantAnswer content={content} />
      )}
      <AssistantSources sources={sources} />
    </div>
  )
}
