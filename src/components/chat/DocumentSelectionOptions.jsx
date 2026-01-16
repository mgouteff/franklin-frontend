
import React, { useState } from 'react';

const styles = {
  container: {
    marginTop: '12px',
  },
  prompt: {
    fontSize: '14px',
    color: '#4A5568',
    marginBottom: '10px',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    marginLeft: '16px',
  },
  option: {
    display: 'inline-block',
    fontSize: '14px',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    color: '#6B7280',
    backgroundColor: 'transparent',
    border: '1px solid #D1D5DB',
    borderRadius: '9999px',
    padding: '6px 14px',
    cursor: 'pointer',
    textAlign: 'left',
    textDecoration: 'none',
    transition: 'all 0.15s ease',
    width: 'fit-content',
  },
  optionHover: {
    backgroundColor: '#F9FAFB',
    borderColor: '#9CA3AF',
    color: '#374151',
  },
  optionDisabled: {
    color: '#D1D5DB',
    borderColor: '#E5E7EB',
    cursor: 'default',
    backgroundColor: 'transparent',
  },
};

/**
 * Renders document selection options as outlined pill-style selectable items.
 *
 * Props:
 *   - prompt: Localized prompt text to display above options (required)
 *   - options: Array of { filename }
 *   - onSelect: Callback when user selects an option
 *   - disabled: Whether selection is disabled
 */
export default function DocumentSelectionOptions({ prompt, options, onSelect, disabled }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  if (!options || options.length === 0) {
    return null;
  }

  return (
    <div style={styles.container}>
      {prompt && (
        <div style={styles.prompt}>
          {prompt}
        </div>
      )}
      <div style={styles.list}>
        {options.map((option, index) => (
          <span
            key={option.filename}
            role="button"
            tabIndex={disabled ? -1 : 0}
            style={{
              ...styles.option,
              ...(hoveredIndex === index && !disabled ? styles.optionHover : {}),
              ...(disabled ? styles.optionDisabled : {}),
            }}
            onClick={() => !disabled && onSelect(option)}
            onKeyDown={(e) => {
              if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                onSelect(option);
              }
            }}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            {option.filename}
          </span>
        ))}
      </div>
    </div>
  );
}
