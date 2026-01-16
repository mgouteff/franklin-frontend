import React, { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { supabase } from './supabaseClient'
import SignIn from './components/auth/SignIn'
import ForgotPassword from './components/auth/ForgotPassword'
import ResetPassword from './components/auth/ResetPassword'
import Chat from './components/chat/Chat'

/**
 * App Root
 * 
 * Handles routing and auth-based route protection.
 * Manages recovery mode to prevent premature redirect during password reset.
 * No auth context yet – session state is managed locally.
 */

const RECOVERY_MODE_KEY = 'franklin_recovery_mode'

const styles = {
  loadingContainer: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  loadingText: {
    fontSize: '16px',
    color: '#6B7280',
  },
}

function AppRoutes({ session, isRecoveryMode, clearRecoveryMode }) {
  const location = useLocation()
  
  // Check if we're currently on the reset-password page
  const isOnResetPage = location.pathname === '/reset-password'
  
  // Determine if user should access protected routes
  // Block access to /chat if in recovery mode (must complete password reset first)
  const canAccessProtected = session && !isRecoveryMode
  
  return (
    <Routes>
      {/* Sign In - redirect to chat if authenticated and not in recovery */}
      <Route
        path="/"
        element={
          canAccessProtected ? <Navigate to="/chat" replace /> : <SignIn />
        }
      />
      
      {/* Forgot Password - always public */}
      <Route
        path="/forgot-password"
        element={<ForgotPassword />}
      />
      
      {/* Reset Password - accessible during recovery mode */}
      <Route
        path="/reset-password"
        element={
          <ResetPassword 
            isRecoveryMode={isRecoveryMode}
            onRecoveryComplete={clearRecoveryMode}
          />
        }
      />
      
      {/* Chat - protected, requires authentication AND not in recovery mode */}
      <Route
        path="/chat"
        element={
          canAccessProtected ? <Chat /> : <Navigate to="/" replace />
        }
      />
      
      {/* Catch-all redirect */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  )
}

export default function App() {
  const [session, setSession] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isRecoveryMode, setIsRecoveryMode] = useState(() => {
    // Initialize from sessionStorage to survive page refresh
    return sessionStorage.getItem(RECOVERY_MODE_KEY) === 'true'
  })

  // Persist recovery mode to sessionStorage
  const setRecoveryMode = (value) => {
    setIsRecoveryMode(value)
    if (value) {
      sessionStorage.setItem(RECOVERY_MODE_KEY, 'true')
    } else {
      sessionStorage.removeItem(RECOVERY_MODE_KEY)
    }
  }

  const clearRecoveryMode = () => {
    console.log('[App] Clearing recovery mode')
    setRecoveryMode(false)
  }

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setIsLoading(false)
    })

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('[App] Auth event:', event)
        console.log('[App] Full session object:', session)
        console.log('[App] User metadata:', session?.user?.user_metadata)
        
        if (event === 'PASSWORD_RECOVERY') {
          console.log('[App] Password recovery mode activated')
          setRecoveryMode(true)
        }
        
        // Note: We do NOT clear recovery mode on SIGNED_IN
        // Recovery mode is only cleared explicitly after successful password update
        
        setSession(session)
      }
    )

    // Cleanup subscription on unmount
    return () => subscription.unsubscribe()
  }, [])

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div style={styles.loadingContainer}>
        <p style={styles.loadingText}>Loading...</p>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <AppRoutes 
        session={session} 
        isRecoveryMode={isRecoveryMode}
        clearRecoveryMode={clearRecoveryMode}
      />
    </BrowserRouter>
  )
}
