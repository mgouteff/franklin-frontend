
import React, { useState } from 'react';

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginTop: '12px',
  },
  button: {
    padding: '10px 16px',
    backgroundColor: '#F7F8FA',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    cursor: 'pointer',
    textAlign: 'left',
    fontSize: '14px',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    color: '#1A1A2E',
    transition: 'all 0.15s ease',
  },
  buttonHover: {
    backgroundColor: '#EDF2F7',
    borderColor: '#CBD5E0',
  },
  buttonDisabled: {
    opacity: 0.6,
    cursor: 'not-allowed',
  },
  documentType: {
    fontSize: '12px',
    color: '#718096',
    marginTop: '2px',
  },
};

export default function DocumentSelectionOptions({ options, onSelect, disabled }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  if (!options || options.length === 0) {
    return null;
  }

  return (
    <div style={styles.container}>
      {options.map((option, index) => (
        <button
          key={option.filename}
          style={{
            ...styles.button,
            ...(hoveredIndex === index && !disabled ? styles.buttonHover : {}),
            ...(disabled ? styles.buttonDisabled : {}),
          }}
          onClick={() => !disabled && onSelect(option)}
          onMouseEnter={() => setHoveredIndex(index)}
          onMouseLeave={() => setHoveredIndex(null)}
          disabled={disabled}
        >
          <div>{option.display_name}</div>
          {option.document_type && (
            <div style={styles.documentType}>
              {option.document_type}
            </div>
          )}
        </button>
      ))}
    </div>
  );
}
