
import React, { useState } from 'react';

const styles = {
  container: {
    marginTop: '12px',
  },
  prompt: {
    fontSize: '14px',
    color: '#4A5568',
    marginBottom: '8px',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  option: {
    fontSize: '14px',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    color: '#3B7DED',
    cursor: 'pointer',
    background: 'none',
    border: 'none',
    padding: 0,
    textAlign: 'left',
    textDecoration: 'none',
  },
  optionHover: {
    textDecoration: 'underline',
  },
  optionDisabled: {
    color: '#A0AEC0',
    cursor: 'default',
  },
};

/**
 * Renders document selection options as clickable link-style text.
 * 
 * Props:
 *   - prompt: Localised prompt text to display above options (required)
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
