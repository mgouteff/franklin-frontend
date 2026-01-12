import React, { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './supabaseClient'
import SignIn from './components/auth/SignIn'
import ForgotPassword from './components/auth/ForgotPassword'
import ResetPassword from './components/auth/ResetPassword'
import Chat from './components/chat/Chat'

/**
 * App Root
 * 
 * Handles routing and auth-based route protection.
 * No auth context yet – session state is managed locally.
 */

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

export default function App() {
  const [session, setSession] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setIsLoading(false)
    })

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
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
      <Routes>
        {/* Sign In - redirect to chat if already authenticated */}
        <Route
          path="/"
          element={
            session ? <Navigate to="/chat" replace /> : <SignIn />
          }
        />
        
        {/* Forgot Password - always public */}
        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />
        
        {/* Reset Password - public, handles its own session validation */}
        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />
        
        {/* Chat - protected, requires authentication */}
        <Route
          path="/chat"
          element={
            session ? <Chat /> : <Navigate to="/" replace />
          }
        />
        
        {/* Catch-all redirect */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  )
}
