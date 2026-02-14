import React, { useState, useRef } from 'react'
import { supabase } from '../../supabaseClient'
import { sendQuery } from '../../services/queryService'
import { generateSelectionAcknowledgment } from '../../utils/documentDisplay'
import Sidebar from './Sidebar'
import ChatScrollContainer from './ChatScrollContainer'
import MessageInput from './MessageInput'

const styles = {
  chatPage: {
    display: 'flex',
    height: '100vh',
    width: '100%',
    backgroundColor: '#FFFFFF',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  chatMain: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
  },
  chatHeader: {
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'center',
    padding: '12px 24px',
    borderBottom: '1px solid #E2E8F0',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatarButton: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: '#3B7DED',
    color: '#FFFFFF',
    fontSize: '14px',
    fontWeight: '600',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarButtonHover: {
    backgroundColor: '#2E6AD6',
  },
  dropdownMenu: {
    position: 'absolute',
    top: '44px',
    right: '0',
    backgroundColor: '#FFFFFF',
    borderRadius: '8px',
    border: '1px solid #E2E8F0',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    minWidth: '150px',
    zIndex: 100,
  },
  dropdownItem: {
    padding: '10px 16px',
    fontSize: '14px',
    color: '#1A1A2E',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  dropdownItemHover: {
    backgroundColor: '#F7F8FA',
  },
  dropdownItemBorder: {
    borderBottom: '1px solid #E2E8F0',
  },
}

export default function Chat() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [messages, setMessages] = useState([])
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false)
  const [avatarHovered, setAvatarHovered] = useState(false)
  const [hoveredMenuItem, setHoveredMenuItem] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  const conversationId = useRef(crypto.randomUUID())

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) {
      console.error('[Chat] Sign out error:', error.message)
    }
  }

  // Main query handler
  const handleSendMessage = async (text, options = {}) => {
    const userMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
    }

    const assistantId = crypto.randomUUID()
    const assistantMessage = {
      id: assistantId,
      role: 'assistant',
      content: 'Thinking...',
      sources: [],
      clarification: null,
    }

    setMessages((prev) => [...prev, userMessage, assistantMessage])
    setIsLoading(true)

    const response = await sendQuery(text, options)

    setIsLoading(false)

    // Handle clarification response
    if (response.status === 'clarify' && response.clarification?.type === 'document_selection') {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantId
            ? {
                ...msg,
                content: response.message,
                clarification: response.clarification,
                selectionMade: false,
              }
            : msg
        )
      )
      return
    }

    // Handle success or error
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === assistantId
          ? {
              ...msg,
              content: response.message || 'Unable to get response. Please try again.',
              sources: response.sources || [],
              clarification: null,
              ux: response.ux || null,
              pipeline: response.pipeline || null,
            }
          : msg
      )
    )

    if (response.status !== 'success') {
      console.warn('[Chat] Response status:', response.status, response)
    }
  }

  // Handler for document selection from clarification UI
  const handleDocumentSelect = async (clarificationMessageId, selectedOption, originalQuestion) => {
    // Mark the clarification message as "selection made" to disable buttons
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === clarificationMessageId
          ? { ...msg, selectionMade: true }
          : msg
      )
    )

    // Generate acknowledgment message
    const acknowledgment = generateSelectionAcknowledgment(selectedOption.filename)

    // Add acknowledgment as a new assistant message
    const ackMessageId = crypto.randomUUID()
    const ackMessage = {
      id: ackMessageId,
      role: 'assistant',
      content: acknowledgment,
      sources: [],
      clarification: null,
      isAcknowledgment: true,
    }

    // Add "Thinking..." placeholder for the actual answer
    const answerMessageId = crypto.randomUUID()
    const answerPlaceholder = {
      id: answerMessageId,
      role: 'assistant',
      content: 'Thinking...',
      sources: [],
      clarification: null,
    }

    setMessages((prev) => [...prev, ackMessage, answerPlaceholder])
    setIsLoading(true)

    // Re-submit query with explicit document selection
    const response = await sendQuery(originalQuestion, {
      filename: selectedOption.filename,
    })

    setIsLoading(false)

    // Update the answer placeholder with the actual response
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === answerMessageId
          ? {
              ...msg,
              content: response.message || 'Unable to get response. Please try again.',
              sources: response.sources || [],
              ux: response.ux || null,
              pipeline: response.pipeline || null,
            }
          : msg
      )
    )

    if (response.status !== 'success') {
      console.warn('[Chat] Response status after document selection:', response.status, response)
    }
  }

  return (
    <div style={styles.chatPage}>
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        onSignOut={handleSignOut}
      />
      <main style={styles.chatMain}>
        <div style={styles.chatHeader}>
          <div style={styles.avatarContainer}>
            <button
              style={{
                ...styles.avatarButton,
                ...(avatarHovered ? styles.avatarButtonHover : {}),
              }}
              onClick={() => setAvatarMenuOpen(!avatarMenuOpen)}
              onMouseEnter={() => setAvatarHovered(true)}
              onMouseLeave={() => setAvatarHovered(false)}
            >
              U
            </button>
            {avatarMenuOpen && (
              <div style={styles.dropdownMenu}>
                <div
                  style={{
                    ...styles.dropdownItem,
                    ...styles.dropdownItemBorder,
                    ...(hoveredMenuItem === 'profile' ? styles.dropdownItemHover : {}),
                  }}
                  onMouseEnter={() => setHoveredMenuItem('profile')}
                  onMouseLeave={() => setHoveredMenuItem(null)}
                >
                  Profile
                </div>
                <div
                  style={{
                    ...styles.dropdownItem,
                    ...(hoveredMenuItem === 'settings' ? styles.dropdownItemHover : {}),
                  }}
                  onMouseEnter={() => setHoveredMenuItem('settings')}
                  onMouseLeave={() => setHoveredMenuItem(null)}
                >
                  Settings
                </div>
              </div>
            )}
          </div>
        </div>
        <ChatScrollContainer
          messages={messages}
          onDocumentSelect={handleDocumentSelect}
          isLoading={isLoading}
        />
        <MessageInput onSend={handleSendMessage} disabled={isLoading} />
      </main>
    </div>
  )
}
