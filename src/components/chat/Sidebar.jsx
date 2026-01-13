import React, { useState } from 'react'

const PLACEHOLDER_CONVERSATIONS = [
  { id: '1', title: 'Employee Benefits Question' },
  { id: '2', title: 'Safety Protocol Inquiry' },
  { id: '3', title: 'Vacation Policy' },
]

const styles = {
  sidebar: {
    width: '260px',
    height: '100vh',
    backgroundColor: '#FAFBFC',
    borderRight: '1px solid #E2E8F0',
    display: 'flex',
    flexDirection: 'column',
    transition: 'width 0.2s ease',
  },
  sidebarCollapsed: {
    width: '60px',
  },
  header: {
    padding: '20px 16px',
    borderBottom: '1px solid #E2E8F0',
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  logoIcon: {
    width: '32px',
    height: '32px',
    backgroundColor: '#3B7DED',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  logoIconText: {
    color: '#FFFFFF',
    fontSize: '18px',
    fontWeight: '700',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  logoText: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#3B7DED',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    letterSpacing: '-0.02em',
  },
  newChatButton: {
    width: '100%',
    padding: '12px 16px',
    marginTop: '16px',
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
  newChatButtonHover: {
    backgroundColor: '#2E6AD6',
  },
  conversationList: {
    flex: 1,
    overflowY: 'auto',
    padding: '16px 8px',
  },
  conversationItem: {
    padding: '10px 12px',
    marginBottom: '4px',
    borderRadius: '8px',
    fontSize: '14px',
    color: '#1A1A2E',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  conversationItemHover: {
    backgroundColor: '#E8F0FE',
  },
  footer: {
    padding: '16px',
    borderTop: '1px solid #E2E8F0',
  },
  collapseButton: {
    width: '100%',
    padding: '8px',
    backgroundColor: 'transparent',
    color: '#6B7280',
    fontSize: '13px',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    border: '1px solid #E2E8F0',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  signOutButton: {
    width: '100%',
    padding: '8px',
    marginTop: '8px',
    backgroundColor: 'transparent',
    color: '#6B7280',
    fontSize: '13px',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    border: '1px solid #E2E8F0',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  hidden: {
    display: 'none',
  },
}

export default function Sidebar({ collapsed, onToggleCollapse, onSignOut }) {
  const [newChatHovered, setNewChatHovered] = useState(false)
  const [hoveredConversation, setHoveredConversation] = useState(null)

  const sidebarStyle = collapsed
    ? { ...styles.sidebar, ...styles.sidebarCollapsed }
    : styles.sidebar

  return (
    <aside style={sidebarStyle}>
      <div style={styles.header}>
        <div style={styles.logoContainer}>
          <div style={styles.logoIcon}>
            <span style={styles.logoIconText}>F</span>
          </div>
          {!collapsed && <span style={styles.logoText}>Franklin</span>}
        </div>
        {!collapsed && (
          <button
            style={{
              ...styles.newChatButton,
              ...(newChatHovered ? styles.newChatButtonHover : {}),
            }}
            onMouseEnter={() => setNewChatHovered(true)}
            onMouseLeave={() => setNewChatHovered(false)}
          >
            New Chat
          </button>
        )}
      </div>

      {!collapsed && (
        <nav style={styles.conversationList}>
          {PLACEHOLDER_CONVERSATIONS.map((conv) => (
            <div
              key={conv.id}
              style={{
                ...styles.conversationItem,
                ...(hoveredConversation === conv.id ? styles.conversationItemHover : {}),
              }}
              onMouseEnter={() => setHoveredConversation(conv.id)}
              onMouseLeave={() => setHoveredConversation(null)}
            >
              {conv.title}
            </div>
          ))}
        </nav>
      )}

      <div style={styles.footer}>
        <button style={styles.collapseButton} onClick={onToggleCollapse}>
          {collapsed ? '→' : '← Collapse'}
        </button>
        {!collapsed && (
          <button style={styles.signOutButton} onClick={onSignOut}>
            Sign Out
          </button>
        )}
      </div>
    </aside>
  )
}
