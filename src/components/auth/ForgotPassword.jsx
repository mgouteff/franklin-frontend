import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../supabaseClient'

/**
 * Forgot Password Screen
 * 
 * Allows users to request a password reset email.
 * Shows success message regardless of whether email exists (security best practice).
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
  successContainer: {
    textAlign: 'center',
  },
  successIcon: {
    width: '64px',
    height: '64px',
    backgroundColor: '#D1FAE5',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 24px auto',
    fontSize: '32px',
  },
  successText: {
    fontSize: '14px',
    color: '#6B7280',
    lineHeight: '1.6',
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

export default function ForgotPassword() {
  const navigate = useNavigate()
  
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [focusedField, setFocusedField] = useState(null)
  const [buttonHovered, setButtonHovered] = useState(false)

  const validateEmail = (value) => {
    if (!value.trim()) return 'Email is required'
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(value)) return 'Please enter a valid email'
    return ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const emailError = validateEmail(email)
    setError(emailError)
    
    if (emailError) return
    
    setIsSubmitting(true)
    
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      
      if (error) {
        console.error('[ForgotPassword] Error:', error.message)
        // Still show success for security (don't reveal if email exists)
      }
      
      // Always show success message
      console.log('[ForgotPassword] Reset email requested for:', email)
      setIsSuccess(true)
      
    } catch (err) {
      console.error('[ForgotPassword] Unexpected error:', err)
      setError('Unable to send reset email. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const getInputStyle = () => {
    let style = { ...styles.input }
    if (focusedField === 'email') {
      style = { ...style, ...styles.inputFocused }
    }
    if (error) {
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
          {isSuccess ? (
            <div style={styles.successContainer}>
              <div style={styles.successIcon}></div>
              <h1 style={styles.title}>Check Your Email</h1>
              <p style={styles.successText}>
                If an account exists for {email}, you will receive a password reset link shortly.
                Please check your inbox and spam folder.
              </p>
              <div style={styles.linkContainer}>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    navigate('/')
                  }}
                  style={styles.link}
                >
                  Back to Sign In
                </a>
              </div>
            </div>
          ) : (
            <>
              <h1 style={styles.title}>Reset Password</h1>
              <p style={styles.subtitle}>
                Enter your email address and we'll send you a link to reset your password.
              </p>
              
              <form style={styles.form} onSubmit={handleSubmit} noValidate>
                <div style={styles.inputWrapper}>
                  <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (error) setError(validateEmail(e.target.value))
                    }}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => {
                      setFocusedField(null)
                      setError(validateEmail(email))
                    }}
                    style={getInputStyle()}
                    autoComplete="email"
                    aria-label="Email address"
                    aria-invalid={!!error}
                    disabled={isSubmitting}
                  />
                  {error && (
                    <span style={styles.errorText} role="alert">
                      {error}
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
                  {isSubmitting ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>
              
              <div style={styles.linkContainer}>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    navigate('/')
                  }}
                  style={styles.link}
                >
                  Back to Sign In
                </a>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer style={styles.footer}>
        <p style={styles.footerText}>Powered by Dunross AI</p>
      </footer>
    </div>
  )
}
