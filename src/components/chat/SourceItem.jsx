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

  return (
    <li style={itemStyle}>
      <div style={styles.docName}>{source.docName}</div>
      <button
        style={{
          ...styles.chunkTitle,
          ...(isHovered ? styles.chunkTitleHover : {}),
        }}
        onClick={() => setIsModalOpen(true)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {source.chunkTitle}
      </button>
      {isModalOpen && (
        <SourceModal source={source} onClose={() => setIsModalOpen(false)} />
      )}
    </li>
  )
}
