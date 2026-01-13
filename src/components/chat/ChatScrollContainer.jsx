import React from 'react'
import UserMessage from './UserMessage'
import AssistantMessageRow from './AssistantMessageRow'

const PLACEHOLDER_MESSAGES = [
  {
    id: 'm1',
    role: 'user',
    content: 'What is the vacation policy for full-time employees?',
  },
  {
    id: 'm2',
    role: 'assistant',
    content:
      'Full-time employees are entitled to 20 days of paid vacation per calendar year. Unused days may be carried over to the following year up to a maximum of 5 days. Vacation requests must be submitted at least two weeks in advance through the HR portal.',
    sources: [
      {
        id: 's1',
        docName: 'Employee_Handbook.pdf',
        chunkTitle: 'Section 4.2 – Vacation Policy',
        chunkText:
          'All full-time employees accrue vacation time at a rate of 1.67 days per month, totaling 20 days per calendar year. Vacation time begins accruing from the first day of employment. Requests for vacation must be submitted through the HR portal at least 14 calendar days prior to the requested start date. Manager approval is required for all vacation requests.',
      },
      {
        id: 's2',
        docName: 'HR_Policy_2024.pdf',
        chunkTitle: 'Annual Leave Entitlement',
        chunkText:
          'Employees who have completed their probationary period are entitled to the full annual leave allocation. Pro-rated leave is available for employees who join mid-year. Leave balances are visible in the employee self-service portal.',
      },
    ],
  },
  {
    id: 'm3',
    role: 'user',
    content: 'Can I carry over more than 5 days?',
  },
  {
    id: 'm4',
    role: 'assistant',
    content:
      'No, the maximum carryover is 5 days. Any additional unused vacation days will expire at the end of the calendar year unless approved by your manager in exceptional circumstances. It is recommended to plan your vacation usage throughout the year to avoid losing accrued days.',
    sources: [
      {
        id: 's3',
        docName: 'Employee_Handbook.pdf',
        chunkTitle: 'Section 4.3 – Carryover Rules',
        chunkText:
          'Vacation carryover is limited to preserve work-life balance and ensure employees take regular breaks. A maximum of 5 days may be carried into the following calendar year. Carried-over days must be used by March 31st of the new year. Exceptions require written approval from department head and HR.',
      },
    ],
  },
]

const styles = {
  container: {
    flex: 1,
    overflowY: 'auto',
    padding: '24px',
  },
}

export default function ChatScrollContainer() {
  return (
    <div style={styles.container}>
      {PLACEHOLDER_MESSAGES.map((msg) =>
        msg.role === 'user' ? (
          <UserMessage key={msg.id} content={msg.content} />
        ) : (
          <AssistantMessageRow
            key={msg.id}
            content={msg.content}
            sources={msg.sources}
          />
        )
      )}
    </div>
  )
}
