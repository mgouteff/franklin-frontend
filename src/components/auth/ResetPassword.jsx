import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../supabaseClient'

/**
 * Reset Password Screen
 * 
 * Allows users to set a new password after clicking the email reset link.
 * Requires an active recovery session from Supabase.
 */

const styles = {
  pageContainer: {
    minHeight: '100vh',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    position: 'relative',
    padding: '1rem',
    boxSizing: 'border-box',
  },
  logoContainer: {
    position: 'absolute',
    top: '24px',
    left: '24px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    zIndex: 10,
  },
  logoIcon: {
    width: '32px',
    height: '32px',
    backgroundColor: '#3B7DED',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoIconText: {
    color: '#FFFFFF',
    fontSize: '18px',
    fontWeight: '700',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  logoText: {
    fontSize: '22px',
    fontWeight: '600',
    color: '#3B7DED',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    letterSpacing: '-0.02em',
  },
  contentWrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    width: '100%',
    maxWidth: '440px',
    zIndex: 1,
  },
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    border: '2px solid #3B7DED',
    boxShadow: '0 4px 24px rgba(59, 125, 237, 0.08), 0 1px 4px rgba(0, 0, 0, 0.04)',
    padding: '48px 40px',
    boxSizing: 'border-box',
  },
  title: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#1A1A2E',
    textAlign: 'center',
    marginBottom: '12px',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    letterSpacing: '-0.02em',
  },
  subtitle: {
    fontSize: '14px',
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: '32px',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    lineHeight: '1.5',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  inputWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  input: {
    width: '100%',
    height: '52px',
    padding: '0 16px',
    fontSize: '16px',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    color: '#1A1A2E',
    backgroundColor: '#FAFBFC',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
  },
  inputFocused: {
    borderColor: '#3B7DED',
    boxShadow: '0 0 0 3px rgba(59, 125, 237, 0.12)',
  },
  inputError: {
    borderColor: '#E53E3E',
    boxShadow: '0 0 0 3px rgba(229, 62, 62, 0.12)',
  },
  errorText: {
    fontSize: '13px',
    color: '#E53E3E',
    marginTop: '4px',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  button: {
    width: '100%',
    height: '52px',
    backgroundColor: '#3B7DED',
    color: '#FFFFFF',
    fontSize: '16px',
    fontWeight: '600',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    marginTop: '8px',
    transition: 'background-color 0.2s ease, transform 0.1s ease',
  },
  buttonHover: {
    backgroundColor: '#2E6AD6',
  },
  buttonDisabled: {
    backgroundColor: '#A0C4F1',
    cursor: 'not-allowed',
  },
  linkContainer: {
    textAlign: 'center',
    marginTop: '24px',
  },
  link: {
    color: '#3B7DED',
    fontSize: '14px',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    textDecoration: 'none',
    cursor: 'pointer',
    transition: 'color 0.2s ease',
  },
  errorContainer: {
    textAlign: 'center',
  },
  errorIcon: {
    width: '64px',
    height: '64px',
    backgroundColor: '#FEE2E2',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 24px auto',
    fontSize: '32px',
  },
  loadingContainer: {
    textAlign: 'center',
  },
  loadingText: {
    fontSize: '16px',
    color: '#6B7280',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  footer: {
    position: 'absolute',
    bottom: '24px',
    left: 0,
    right: 0,
    textAlign: 'center',
    zIndex: 1,
  },
  footerText: {
    fontSize: '13px',
    color: '#6B7280',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },
}

export default function ResetPassword() {
  const navigate = useNavigate()
  
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({ password: '', confirmPassword: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [focusedField, setFocusedField] = useState(null)
  const [buttonHovered, setButtonHovered] = useState(false)
  
  // Recovery session state
  const [isValidSession, setIsValidSession] = useState(false)
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [sessionError, setSessionError] = useState('')

  useEffect(() => {
    // Listen for PASSWORD_RECOVERY event from Supabase
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('[ResetPassword] Auth event:', event)
        
        if (event === 'PASSWORD_RECOVERY') {
          console.log('[ResetPassword] Recovery session detected')
          setIsValidSession(true)
          setIsCheckingSession(false)
        } else if (event === 'SIGNED_IN' && session) {
          // User completed password reset and is now signed in
          console.log('[ResetPassword] User signed in after reset')
          navigate('/chat', { replace: true })
        }
      }
    )

    // Also check if there's already a session (in case event already fired)
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (session) {
        // Check if this is a recovery session by looking at the URL
        const hashParams = new URLSearchParams(window.location.hash.substring(1))
        const type = hashParams.get('type')
        
        if (type === 'recovery') {
          console.log('[ResetPassword] Recovery session found in URL')
          setIsValidSession(true)
        } else {
          // Regular session - user might have navigated here directly
          console.log('[ResetPassword] Regular session, redirecting to chat')
          navigate('/chat', { replace: true })
          return
        }
      }
      
      // Give Supabase a moment to process the URL tokens
      setTimeout(() => {
        if (!isValidSession) {
          setIsCheckingSession(false)
          setSessionError('Invalid or expired reset link. Please request a new one.')
        }
      }, 2000)
    }
    
    checkSession()

    return () => subscription.unsubscribe()
  }, [navigate, isValidSession])

  const validatePassword = (value) => {
    if (!value) return 'Password is required'
    if (value.length < 8) return 'Password must be at least 8 characters'
    return ''
  }

  const validateConfirmPassword = (value) => {
    if (!value) return 'Please confirm your password'
    if (value !== password) return 'Passwords do not match'
    return ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const passwordError = validatePassword(password)
    const confirmError = validateConfirmPassword(confirmPassword)
    
    setErrors({ password: passwordError, confirmPassword: confirmError })
    
    if (passwordError || confirmError) return
    
    setIsSubmitting(true)
    
    try {
      const { error } = await supabase.auth.updateUser({ password })
      
      if (error) {
        console.error('[ResetPassword] Error:', error.message)
        setErrors({ password: '', confirmPassword: error.message })
        return
      }
      
      console.log('[ResetPassword] Password updated successfully')
      // The onAuthStateChange listener will handle navigation to /chat
      
    } catch (err) {
      console.error('[ResetPassword] Unexpected error:', err)
      setErrors({ password: '', confirmPassword: 'Unable to reset password. Please try again.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const getInputStyle = (fieldName, hasError) => {
    let style = { ...styles.input }
    if (focusedField === fieldName) {
      style = { ...style, ...styles.inputFocused }
    }
    if (hasError) {
      style = { ...style, ...styles.inputError }
    }
    return style
  }

  const getButtonStyle = () => {
    let style = { ...styles.button }
    if (isSubmitting) {
      style = { ...style, ...styles.buttonDisabled }
    } else if (buttonHovered) {
      style = { ...style, ...styles.buttonHover }
    }
    return style
  }

  // Show loading while checking session
  if (isCheckingSession) {
    return (
      <div style={styles.pageContainer}>
        <div style={styles.logoContainer}>
          <div style={styles.logoIcon}>
            <span style={styles.logoIconText}>F</span>
          </div>
          <span style={styles.logoText}>Franklin</span>
        </div>
        <div style={styles.contentWrapper}>
          <div style={styles.card}>
            <div style={styles.loadingContainer}>
              <p style={styles.loadingText}>Verifying reset link...</p>
            </div>
          </div>
        </div>
        <footer style={styles.footer}>
          <p style={styles.footerText}>Powered by Dunross AI</p>
        </footer>
      </div>
    )
  }

  // Show error if invalid session
  if (sessionError) {
    return (
      <div style={styles.pageContainer}>
        <div style={styles.logoContainer}>
          <div style={styles.logoIcon}>
            <span style={styles.logoIconText}>F</span>
          </div>
          <span style={styles.logoText}>Franklin</span>
        </div>
        <div style={styles.contentWrapper}>
          <div style={styles.card}>
            <div style={styles.errorContainer}>
              <div style={styles.errorIcon}></div>
              <h1 style={styles.title}>Link Expired</h1>
              <p style={styles.subtitle}>{sessionError}</p>
              <div style={styles.linkContainer}>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    navigate('/forgot-password')
                  }}
                  style={styles.link}
                >
                  Request New Reset Link
                </a>
              </div>
            </div>
          </div>
        </div>
        <footer style={styles.footer}>
          <p style={styles.footerText}>Powered by Dunross AI</p>
        </footer>
      </div>
    )
  }

  return (
    <div style={styles.pageContainer}>
      {/* Logo */}
      <div style={styles.logoContainer}>
        <div style={styles.logoIcon}>
          <span style={styles.logoIconText}>F</span>
        </div>
        <span style={styles.logoText}>Franklin</span>
      </div>

      {/* Main content */}
      <div style={styles.contentWrapper}>
        <div style={styles.card}>
          <h1 style={styles.title}>Set New Password</h1>
          <p style={styles.subtitle}>
            Enter your new password below.
          </p>
          
          <form style={styles.form} onSubmit={handleSubmit} noValidate>
            <div style={styles.inputWrapper}>
              <input
                type="password"
                placeholder="New password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (errors.password) {
                    setErrors((prev) => ({ ...prev, password: validatePassword(e.target.value) }))
                  }
                }}
                onFocus={() => setFocusedField('password')}
                onBlur={() => {
                  setFocusedField(null)
                  setErrors((prev) => ({ ...prev, password: validatePassword(password) }))
                }}
                style={getInputStyle('password', !!errors.password)}
                autoComplete="new-password"
                aria-label="New password"
                aria-invalid={!!errors.password}
                disabled={isSubmitting}
              />
              {errors.password && (
                <span style={styles.errorText} role="alert">
                  {errors.password}
                </span>
              )}
            </div>
            
            <div style={styles.inputWrapper}>
              <input
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value)
                  if (errors.confirmPassword) {
                    setErrors((prev) => ({ ...prev, confirmPassword: validateConfirmPassword(e.target.value) }))
                  }
                }}
                onFocus={() => setFocusedField('confirmPassword')}
                onBlur={() => {
                  setFocusedField(null)
                  setErrors((prev) => ({ ...prev, confirmPassword: validateConfirmPassword(confirmPassword) }))
                }}
                style={getInputStyle('confirmPassword', !!errors.confirmPassword)}
                autoComplete="new-password"
                aria-label="Confirm new password"
                aria-invalid={!!errors.confirmPassword}
                disabled={isSubmitting}
              />
              {errors.confirmPassword && (
                <span style={styles.errorText} role="alert">
                  {errors.confirmPassword}
                </span>
              )}
            </div>
            
            <button
              type="submit"
              style={getButtonStyle()}
              onMouseEnter={() => setButtonHovered(true)}
              onMouseLeave={() => setButtonHovered(false)}
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>

      {/* Footer */}
      <footer style={styles.footer}>
        <p style={styles.footerText}>Powered by Dunross AI</p>
      </footer>
    </div>
  )
}
