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
  analysisBodyHtml: {
    fontSize: '14px',
    lineHeight: '1.7',
    color: '#374151',
  },
}

const htmlBodyCss = `
.ldo-analysis-body p {
  margin: 0 0 12px 0;
}
.ldo-analysis-body p:last-child {
  margin-bottom: 0;
}
.ldo-analysis-body ul,
.ldo-analysis-body ol {
  margin: 0 0 12px 0;
  padding-left: 24px;
}
.ldo-analysis-body ul:last-child,
.ldo-analysis-body ol:last-child {
  margin-bottom: 0;
}
.ldo-analysis-body li {
  margin-bottom: 6px;
}
.ldo-analysis-body li:last-child {
  margin-bottom: 0;
}
`

const containsHtml = (text) => /<[a-z][\s\S]*?>/i.test(text)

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
            <style>{htmlBodyCss}</style>
            {analysis.map((section, i) => {
              const isHtml = containsHtml(section.body)
              console.log('[LDO] USING UPDATED LdoAnswer COMPONENT')
              console.log('[LDO] HTML DETECT:', isHtml)
              console.log('[LDO] BODY PREVIEW:', section.body.slice(0, 120))
              console.log('[LDO] BODY TYPE:', typeof section.body)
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
                  {isHtml ? (
                    <div
                      className="ldo-analysis-body"
                      style={styles.analysisBodyHtml}
                      dangerouslySetInnerHTML={{ __html: section.body }}
                    />
                  ) : (
                    section.body.split('\n\n').filter(Boolean).map((para, j, arr) => (
                      <p
                        key={j}
                        style={{
                          ...styles.paragraph,
                          ...(j === arr.length - 1 ? styles.paragraphLast : {}),
                        }}
                      >
                        {para}
                      </p>
                    ))
                  )}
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
