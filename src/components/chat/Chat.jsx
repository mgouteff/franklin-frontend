import React, { useState } from 'react'
import { supabase } from '../../supabaseClient'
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
    minWidth: 0, // Prevents flex item from overflowing
  },
}

export default function Chat() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) {
      console.error('[Chat] Sign out error:', error.message)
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
        <ChatScrollContainer />
        <MessageInput />
      </main>
    </div>
  )
}
