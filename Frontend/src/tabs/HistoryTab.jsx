import { useEffect, useState } from 'react'
import api from '../api/axios'

function HistoryTab() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const { data } = await api.get('/ai/history')
        setHistory(data || [])
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load history')
      } finally {
        setLoading(false)
      }
    }

    loadHistory()
  }, [])

  const typeMeta = {
    resume: { label: 'Resume', icon: '📄' },
    interview: { label: 'Interview', icon: '🎯' },
    'cover-letter': { label: 'Cover Letter', icon: '✉️' },
  }

  if (loading) {
    return <p style={{ color: '#94a3b8' }}>Loading your history...</p>
  }

  return (
    <div>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>History</h2>
      <p style={{ color: '#94a3b8', fontSize: 13, marginBottom: 24 }}>
        Your previous AI sessions are stored per account.
      </p>

      {error && <p style={{ color: '#ef4444', marginBottom: 12 }}>{error}</p>}
      {!error && history.length === 0 && <p style={{ color: '#94a3b8' }}>No sessions yet. Run your first AI tool.</p>}

      {history.map((item) => {
        const meta = typeMeta[item.type] || { label: 'Session', icon: '🧠' }
        const when = new Date(item.createdAt).toLocaleString()

        return (
          <div
            key={item._id}
            style={{
              background: 'linear-gradient(180deg, rgba(17,24,39,0.95), rgba(17,24,39,0.62))',
              border: '1px solid rgba(99,119,166,0.22)',
              borderRadius: 12,
              padding: '16px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 10,
              boxShadow: 'rgba(0,0,0,0.26) 0 22px 70px -55px',
              backdropFilter: 'blur(8px)',
            }}
          >
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <span style={{ fontSize: 22 }}>{meta.icon}</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{meta.label} — {item.role || 'General'}</div>
                <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>{when}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {item.resumeScore != null && <span style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981',
                fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 20 }}>{item.resumeScore}%</span>}
              {Array.isArray(item.questions) && item.questions.length > 0 && <span style={{ background: 'rgba(99,102,241,0.12)', color: '#818cf8',
                fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 20 }}>{item.questions.length} Qs</span>}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default HistoryTab