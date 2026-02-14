import React from 'react'

const styles = {
  container: {
    backgroundColor: '#F7F8FA',
    borderRadius: '4px 16px 16px 16px',
    border: '1px solid #E2E8F0',
    padding: '24px',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  sectionLabel: {
    fontSize: '11px',
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: '8px',
  },
  directAnswer: {
    marginBottom: '24px',
  },
  answerText: {
    fontSize: '16px',
    fontWeight: '500',
    lineHeight: '1.6',
    color: '#1A1A2E',
    margin: 0,
  },
  divider: {
    border: 'none',
    borderTop: '1px solid #E2E8F0',
    margin: '0 0 24px 0',
  },
  analysisSection: {
    marginBottom: '24px',
  },
  analysisHeading: {
    fontSize: '15px',
    fontWeight: '600',
    color: '#1A1A2E',
    margin: '20px 0 8px 0',
  },
  analysisHeadingFirst: {
    marginTop: '12px',
  },
  paragraph: {
    fontSize: '14px',
    lineHeight: '1.7',
    color: '#374151',
    margin: '0 0 12px 0',
  },
  paragraphLast: {
    marginBottom: 0,
  },
  consequencesSection: {
    marginBottom: 0,
  },
}

export default function LdoAnswer({ ux }) {
  if (!ux) {
    return null
  }

  const { direct_answer, analysis = [], practical_consequences } = ux

  return (
    <div style={styles.container}>
      {/* Direct Answer */}
      {direct_answer && (
        <div style={styles.directAnswer}>
          <div style={styles.sectionLabel}>Direct Answer</div>
          <p style={styles.answerText}>{direct_answer}</p>
        </div>
      )}

      {/* Legal Analysis */}
      {analysis.length > 0 && (
        <>
          <hr style={styles.divider} />
          <div style={styles.analysisSection}>
            <div style={styles.sectionLabel}>Legal Analysis</div>
            {analysis.map((section, i) => {
              const paragraphs = section.body.split('\n\n').filter(Boolean)
              return (
                <div key={i}>
                  <h3
                    style={{
                      ...styles.analysisHeading,
                      ...(i === 0 ? styles.analysisHeadingFirst : {}),
                    }}
                  >
                    {section.heading}
                  </h3>
                  {paragraphs.map((para, j) => (
                    <p
                      key={j}
                      style={{
                        ...styles.paragraph,
                        ...(j === paragraphs.length - 1 ? styles.paragraphLast : {}),
                      }}
                    >
                      {para}
                    </p>
                  ))}
                </div>
              )
            })}
          </div>
        </>
      )}

      {/* Practical Consequences */}
      {practical_consequences && (
        <>
          <hr style={styles.divider} />
          <div style={styles.consequencesSection}>
            <div style={styles.sectionLabel}>Practical Consequences</div>
            {practical_consequences
              .split('\n\n')
              .filter(Boolean)
              .map((para, i, arr) => (
                <p
                  key={i}
                  style={{
                    ...styles.paragraph,
                    ...(i === arr.length - 1 ? styles.paragraphLast : {}),
                  }}
                >
                  {para}
                </p>
              ))}
          </div>
        </>
      )}
    </div>
  )
}
