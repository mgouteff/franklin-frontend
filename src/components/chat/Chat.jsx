import React from 'react'
import { supabase } from '../../supabaseClient'

/**
 * Chat Page (Placeholder)
 * 
 * This is the main authenticated experience.
 * Will be replaced with full chat UI in a future iteration.
 */

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  heading: {
    fontSize: '24px',
    fontWeight: '600',
    color: '#1A1A2E',
    marginBottom: '16px',
  },
  subtext: {
    fontSize: '14px',
    color: '#6B7280',
    marginBottom: '24px',
  },
  signOutButton: {
    padding: '12px 24px',
    fontSize: '14px',
    fontWeight: '500',
    color: '#3B7DED',
    backgroundColor: 'transparent',
    border: '1px solid #3B7DED',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
  },
}

export default function Chat() {
  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) {
      console.error('[Chat] Sign out error:', error.message)
    } else {
      console.log('[Chat] Signed out successfully')
      // Navigation will be handled by auth state change in App.jsx
    }
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Welcome to Franklin</h1>
      <p style={styles.subtext}>You are signed in. Chat UI coming soon.</p>
      <button
        style={styles.signOutButton}
        onClick={handleSignOut}
        onMouseEnter={(e) => e.target.style.backgroundColor = '#F0F7FF'}
        onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
      >
        Sign Out
      </button>
    </div>
  )
}
