import React, { useState } from 'react'

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    width: '90%',
    maxWidth: '600px',
    maxHeight: '70vh',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: '20px 24px 16px',
    borderBottom: '1px solid #E2E8F0',
  },
  headerText: {
    flex: 1,
    paddingRight: '16px',
  },
  title: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#1A1A2E',
    margin: 0,
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  subtitle: {
    fontSize: '13px',
    color: '#6B7280',
    marginTop: '4px',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  sourceTypeBadge: {
    fontSize: '10px',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginTop: '8px',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  closeButton: {
    background: 'none',
    border: 'none',
    fontSize: '24px',
    color: '#6B7280',
    cursor: 'pointer',
    padding: '0',
    lineHeight: 1,
    transition: 'color 0.15s ease',
  },
  closeButtonHover: {
    color: '#1A1A2E',
  },
  content: {
    padding: '20px 24px 24px',
    overflowY: 'auto',
    fontSize: '14px',
    lineHeight: '1.7',
    color: '#1A1A2E',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    whiteSpace: 'pre-wrap',
  },
}

export default function SourceModal({ source, onClose }) {
  const [closeHovered, setCloseHovered] = useState(false)

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  // Determine what to display - prefer new fields, fall back to legacy
  const displayName = source.instrumentName || source.docName
  const displayRef = source.instrumentRef
  const displayLocation = source.locationRef || source.chunkTitle
  const displayType = source.sourceType

  return (
    <div style={styles.overlay} onClick={handleOverlayClick}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <div style={styles.headerText}>
            {/* Instrument name as title */}
            <h3 style={styles.title}>{displayName}</h3>
            
            {/* Formal reference (e.g., "Act No. 262/2006 Coll.") */}
            {displayRef && (
              <div style={styles.subtitle}>{displayRef}</div>
            )}
            
            {/* Location reference */}
            <div style={styles.subtitle}>{displayLocation}</div>
            
            {/* Source type badge (presentation-only) */}
            {displayType && displayType !== 'unknown' && (
              <div style={styles.sourceTypeBadge}>
                {displayType.replace(/_/g, ' ')}
              </div>
            )}
          </div>
          <button
            style={{
              ...styles.closeButton,
              ...(closeHovered ? styles.closeButtonHover : {}),
            }}
            onClick={onClose}
            onMouseEnter={() => setCloseHovered(true)}
            onMouseLeave={() => setCloseHovered(false)}
            aria-label="Close"
          >
            ×
          </button>
        </div>
        {/* Full chunk text - primary source content, no truncation */}
        <div style={styles.content}>{source.chunkText}</div>
      </div>
    </div>
  )
}
