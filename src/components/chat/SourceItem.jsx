import React, { useState } from 'react'
import SourceModal from './SourceModal'

const styles = {
  item: {
    marginBottom: '12px',
    paddingBottom: '12px',
    borderBottom: '1px solid #E2E8F0',
  },
  itemLast: {
    marginBottom: 0,
    paddingBottom: 0,
    borderBottom: 'none',
  },
  instrumentName: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#1A1A2E',
    marginBottom: '2px',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  instrumentRef: {
    fontSize: '10px',
    color: '#6B7280',
    marginBottom: '4px',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  sourceType: {
    fontSize: '9px',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '6px',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  docName: {
    fontSize: '11px',
    color: '#6B7280',
    marginBottom: '4px',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  chunkTitle: {
    background: 'none',
    border: 'none',
    padding: 0,
    color: '#3B7DED',
    fontSize: '13px',
    fontWeight: '500',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'color 0.15s ease',
  },
  chunkTitleHover: {
    color: '#2E6AD6',
    textDecoration: 'underline',
  },
}

export default function SourceItem({ source, isLast }) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  const itemStyle = isLast
    ? { ...styles.item, ...styles.itemLast }
    : styles.item

  // Determine what to display - prefer new fields, fall back to legacy
  const displayName = source.instrumentName || source.docName
  const displayRef = source.instrumentRef
  const displayLocation = source.locationRef || source.chunkTitle
  const displayType = source.sourceType

  return (
    <li style={itemStyle}>
      {/* Authority header - instrument name */}
      {displayName && (
        <div style={styles.instrumentName}>{displayName}</div>
      )}
      
      {/* Formal reference (e.g., "Act No. 262/2006 Coll.") */}
      {displayRef && (
        <div style={styles.instrumentRef}>{displayRef}</div>
      )}
      
      {/* Source type badge (presentation-only) */}
      {displayType && displayType !== 'unknown' && (
        <div style={styles.sourceType}>
          {displayType.replace(/_/g, ' ')}
        </div>
      )}
      
      {/* Location reference (clickable to open modal) */}
      <button
        style={{
          ...styles.chunkTitle,
          ...(isHovered ? styles.chunkTitleHover : {}),
        }}
        onClick={() => setIsModalOpen(true)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {displayLocation}
      </button>
      
      {isModalOpen && (
        <SourceModal source={source} onClose={() => setIsModalOpen(false)} />
      )}
    </li>
  )
}
