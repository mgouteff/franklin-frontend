import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';

/**
 * SignIn Component
 * 
 * A production-ready sign-in screen matching the Franklin/Dunross AI design spec.
 * Fully responsive: desktop, tablet, and mobile optimized.
 * Structured for future React Native / Expo portability.
 * 
 * @component
 */

// ============================================
// STYLES
// ============================================

const styles = {
  // Page container - full viewport, centered content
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

  // Background decorative elements (subtle blue circles)
  backgroundDecorTopRight: {
    position: 'absolute',
    top: '-50px',
    right: '-80px',
    width: '280px',
    height: '280px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #E8F0FE 0%, #D4E4FC 100%)',
    opacity: 0.7,
    pointerEvents: 'none',
    zIndex: 0,
  },

  backgroundDecorBottomLeft: {
    position: 'absolute',
    bottom: '-40px',
    left: '-60px',
    width: '200px',
    height: '200px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #C8D8F0 0%, #A8C4E8 100%)',
    opacity: 0.5,
    pointerEvents: 'none',
    zIndex: 0,
  },

  // Logo container - positioned top-left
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
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
  },

  logoText: {
    fontSize: '22px',
    fontWeight: '600',
    color: '#3B7DED',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    letterSpacing: '-0.02em',
  },

  // Main content wrapper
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

  // Sign-in card
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    border: '2px solid #3B7DED',
    boxShadow: '0 4px 24px rgba(59, 125, 237, 0.08), 0 1px 4px rgba(0, 0, 0, 0.04)',
    padding: '48px 40px',
    boxSizing: 'border-box',
  },

  // Card title
  title: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#1A1A2E',
    textAlign: 'center',
    marginBottom: '32px',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    letterSpacing: '-0.02em',
  },

  // Form container
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },

  // Input wrapper (for potential validation states)
  inputWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },

  // Base input styles
  input: {
    width: '100%',
    height: '52px',
    padding: '0 16px',
    fontSize: '16px',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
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

  // Placeholder styling (handled via CSS-in-JS limitations, use ::placeholder in real CSS)
  // For production, extract to CSS module or styled-components

  // Error message
  errorText: {
    fontSize: '13px',
    color: '#E53E3E',
    marginTop: '4px',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
  },

  // Primary button
  button: {
    width: '100%',
    height: '52px',
    backgroundColor: '#3B7DED',
    color: '#FFFFFF',
    fontSize: '16px',
    fontWeight: '600',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    marginTop: '8px',
    transition: 'background-color 0.2s ease, transform 0.1s ease',
  },

  buttonHover: {
    backgroundColor: '#2E6AD6',
  },

  buttonActive: {
    transform: 'scale(0.98)',
  },

  buttonDisabled: {
    backgroundColor: '#A0C4F1',
    cursor: 'not-allowed',
  },

  // Secondary link
  linkContainer: {
    textAlign: 'center',
    marginTop: '24px',
  },

  link: {
    color: '#3B7DED',
    fontSize: '14px',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    textDecoration: 'none',
    cursor: 'pointer',
    transition: 'color 0.2s ease',
  },

  linkHover: {
    color: '#2E6AD6',
    textDecoration: 'underline',
  },

  // Footer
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
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
  },
};

// ============================================
// RESPONSIVE STYLES (applied via media query simulation)
// ============================================

const getResponsiveStyles = (windowWidth) => {
  // Mobile: < 480px
  if (windowWidth < 480) {
    return {
      card: {
        ...styles.card,
        padding: '32px 24px',
        borderRadius: '12px',
      },
      title: {
        ...styles.title,
        fontSize: '24px',
        marginBottom: '24px',
      },
      logoContainer: {
        ...styles.logoContainer,
        top: '16px',
        left: '16px',
      },
      input: {
        ...styles.input,
        height: '48px',
        fontSize: '16px', // Prevents iOS zoom
      },
      button: {
        ...styles.button,
        height: '48px',
      },
    };
  }
  
  // Tablet: 480px - 768px
  if (windowWidth < 768) {
    return {
      card: {
        ...styles.card,
        padding: '40px 32px',
      },
      title: {
        ...styles.title,
        fontSize: '26px',
      },
      logoContainer: {
        ...styles.logoContainer,
        top: '20px',
        left: '20px',
      },
      input: styles.input,
      button: styles.button,
    };
  }
  
  // Desktop: >= 768px
  return {
    card: styles.card,
    title: styles.title,
    logoContainer: styles.logoContainer,
    input: styles.input,
    button: styles.button,
  };
};

// ============================================
// LOGO COMPONENT
// ============================================

const FranklinLogo = ({ style }) => (
  <div style={{ ...styles.logoContainer, ...style }}>
    <div style={styles.logoIcon}>
      <span style={styles.logoIconText}>F</span>
    </div>
    <span style={styles.logoText}>Franklin</span>
  </div>
);

// ============================================
// MAIN COMPONENT
// ============================================

export default function SignIn() {
  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({ email: '', password: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Navigation
  const navigate = useNavigate();
  
  // UI state
  const [focusedField, setFocusedField] = useState(null);
  const [buttonHovered, setButtonHovered] = useState(false);
  const [buttonActive, setButtonActive] = useState(false);
  const [linkHovered, setLinkHovered] = useState(false);
  
  // Responsive state
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );
  
  // Handle window resize
  React.useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Get responsive styles
  const responsive = getResponsiveStyles(windowWidth);
  
  // ----------------------------------------
  // Validation
  // ----------------------------------------
  
  const validateEmail = (value) => {
    if (!value.trim()) return 'Email is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) return 'Please enter a valid email';
    return '';
  };
  
  const validatePassword = (value) => {
    if (!value) return 'Password is required';
    return '';
  };
  
  // ----------------------------------------
  // Handlers
  // ----------------------------------------
  
  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    if (errors.email) {
      setErrors((prev) => ({ ...prev, email: validateEmail(value) }));
    }
  };
  
  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPassword(value);
    if (errors.password) {
      setErrors((prev) => ({ ...prev, password: validatePassword(value) }));
    }
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate all fields
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    
    setErrors({ email: emailError, password: passwordError });
    
    if (emailError || passwordError) return;
    
    setIsSubmitting(true);
    
    // Clear any previous auth errors
    setErrors({ email: '', password: '' });
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      });
      
      if (error) {
        // Handle Supabase auth errors
        if (error.message.includes('Invalid login credentials')) {
          setErrors({ email: '', password: 'Invalid email or password' });
        } else if (error.message.includes('Email not confirmed')) {
          setErrors({ email: 'Please verify your email address', password: '' });
        } else {
          // Generic auth error
          setErrors({ email: '', password: error.message });
        }
        return;
      }
      
      // Success - session is now managed by Supabase
      console.log('[SignIn] Authentication successful');
      console.log('[SignIn] User ID:', data.user?.id);
      
      // Navigate to authenticated view
      navigate('/chat', { replace: true });
      
    } catch (err) {
      // Network or unexpected errors
      console.error('[SignIn] Unexpected error:', err);
      setErrors({ email: '', password: 'Unable to connect. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleForgotPassword = () => {
    // TODO: Implement forgot password navigation/modal
    // Example:
    // router.push('/forgot-password');
    // or
    // setShowForgotPasswordModal(true);
    console.log('Forgot password clicked');
  };
  
  // ----------------------------------------
  // Input style computation
  // ----------------------------------------
  
  const getInputStyle = (fieldName, hasError) => {
    let style = { ...responsive.input };
    
    if (focusedField === fieldName) {
      style = { ...style, ...styles.inputFocused };
    }
    
    if (hasError) {
      style = { ...style, ...styles.inputError };
    }
    
    return style;
  };
  
  // ----------------------------------------
  // Button style computation
  // ----------------------------------------
  
  const getButtonStyle = () => {
    let style = { ...responsive.button };
    
    if (isSubmitting) {
      style = { ...style, ...styles.buttonDisabled };
    } else if (buttonActive) {
      style = { ...style, ...styles.buttonHover, ...styles.buttonActive };
    } else if (buttonHovered) {
      style = { ...style, ...styles.buttonHover };
    }
    
    return style;
  };
  
  // ----------------------------------------
  // Render
  // ----------------------------------------
  
  return (
    <div style={styles.pageContainer}>
      {/* Background decorative elements */}
      <div style={styles.backgroundDecorTopRight} aria-hidden="true" />
      <div style={styles.backgroundDecorBottomLeft} aria-hidden="true" />
      
      {/* Logo */}
      <FranklinLogo style={responsive.logoContainer} />
      
      {/* Main content */}
      <div style={styles.contentWrapper}>
        <div style={responsive.card}>
          <h1 style={responsive.title}>Sign In</h1>
          
          <form style={styles.form} onSubmit={handleSubmit} noValidate>
            {/* Email input */}
            <div style={styles.inputWrapper}>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={handleEmailChange}
                onFocus={() => setFocusedField('email')}
                onBlur={() => {
                  setFocusedField(null);
                  setErrors((prev) => ({ ...prev, email: validateEmail(email) }));
                }}
                style={getInputStyle('email', !!errors.email)}
                autoComplete="email"
                aria-label="Email address"
                aria-invalid={!!errors.email}
                disabled={isSubmitting}
              />
              {errors.email && (
                <span style={styles.errorText} role="alert">
                  {errors.email}
                </span>
              )}
            </div>
            
            {/* Password input */}
            <div style={styles.inputWrapper}>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={handlePasswordChange}
                onFocus={() => setFocusedField('password')}
                onBlur={() => {
                  setFocusedField(null);
                  setErrors((prev) => ({ ...prev, password: validatePassword(password) }));
                }}
                style={getInputStyle('password', !!errors.password)}
                autoComplete="current-password"
                aria-label="Password"
                aria-invalid={!!errors.password}
                disabled={isSubmitting}
              />
              {errors.email && !errors.password ? null : errors.password && (
                <span style={styles.errorText} role="alert">
                  {errors.password}
                </span>
              )}
            </div>
            
            {/* Submit button */}
            <button
              type="submit"
              style={getButtonStyle()}
              onMouseEnter={() => setButtonHovered(true)}
              onMouseLeave={() => {
                setButtonHovered(false);
                setButtonActive(false);
              }}
              onMouseDown={() => setButtonActive(true)}
              onMouseUp={() => setButtonActive(false)}
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
          
          {/* Forgot password link */}
          <div style={styles.linkContainer}>
            <a
              href="#forgot-password"
              onClick={(e) => {
                e.preventDefault();
                handleForgotPassword();
              }}
              style={{
                ...styles.link,
                ...(linkHovered ? styles.linkHover : {}),
              }}
              onMouseEnter={() => setLinkHovered(true)}
              onMouseLeave={() => setLinkHovered(false)}
            >
              Forgot your password? Click here
            </a>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <footer style={styles.footer}>
        <p style={styles.footerText}>Powered by Dunross AI</p>
      </footer>
    </div>
  );
}
