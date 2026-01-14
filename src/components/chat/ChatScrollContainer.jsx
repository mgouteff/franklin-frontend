import React from 'react'
import UserMessage from './UserMessage'
import AssistantMessageRow from './AssistantMessageRow'

const styles = {
  container: {
    flex: 1,
    overflowY: 'auto',
    padding: '24px',
  },
}

export default function ChatScrollContainer({ messages }) {
  return (
    <div style={styles.container}>
      {messages.map((msg) =>
        msg.role === 'user' ? (
          <UserMessage key={msg.id} content={msg.content} />
        ) : (
          <AssistantMessageRow
            key={msg.id}
            content={msg.content}
            sources={msg.sources}
          />
        )
      )}
    </div>
  )
}
