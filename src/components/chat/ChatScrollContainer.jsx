import React from 'react'
import UserMessage from './UserMessage'
import AssistantMessageRow from './AssistantMessageRow'
import DocumentSelectionOptions from './DocumentSelectionOptions'

const styles = {
  container: {
    flex: 1,
    overflowY: 'auto',
    padding: '24px',
  },
}

export default function ChatScrollContainer({ messages, onDocumentSelect, isLoading }) {
  return (
    <div style={styles.container}>
      {messages.map((msg) =>
        msg.role === 'user' ? (
          <UserMessage key={msg.id} content={msg.content} />
        ) : (
          <div key={msg.id}>
            <AssistantMessageRow
              content={msg.content}
              sources={msg.sources}
              ux={msg.ux}
              pipeline={msg.pipeline}
            />
            {msg.clarification && msg.clarification.type === 'document_selection' && (
              <DocumentSelectionOptions
                prompt={msg.clarification.prompt}
                options={msg.clarification.options}
                onSelect={(option) => onDocumentSelect(
                  msg.id,
                  option,
                  msg.clarification.original_question
                )}
                disabled={msg.selectionMade || isLoading}
              />
            )}
          </div>
        )
      )}
    </div>
  )
}
