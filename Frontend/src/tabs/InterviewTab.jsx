import { useState } from 'react'
import api from '../api/axios'

export default function InterviewTab({ onUsageUpdate }) {
  const isMobile = window.innerWidth < 768
  const [role, setRole] = useState('')
  const [company, setCompany] = useState('')
  const [loading, setLoading] = useState(false)
  const [questions, setQuestions] = useState([])
  const [open, setOpen] = useState(null)
  const [error, setError] = useState('')

  const generate = async () => {
    if (!role.trim()) return
    setLoading(true); setQuestions([]); setOpen(null); setError('')
    try {
      const res = await api.post('/ai/interview-questions', { role, company })
      setQuestions(res.data.questions)
      onUsageUpdate?.(res.data.usage)
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2 style={h2}>Interview Prep</h2>
      <p style={sub}>Enter the role and company → get targeted interview questions with answer hints.</p>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 12, marginBottom: 16 }}>
        <div>
          <label style={label}>Target Role *</label>
          <input value={role} onChange={e => setRole(e.target.value)}
            placeholder="Full Stack Developer" style={input} />
        </div>
        <div>
          <label style={label}>Company (optional)</label>
          <input value={company} onChange={e => setCompany(e.target.value)}
            placeholder="e.g. Advith ITeC" style={input} />
        </div>
      </div>
      <button onClick={generate} disabled={!role || loading} style={btn}>
        {loading ? '⏳ Generating...' : '🎯 Generate Questions'}
      </button>

      {error && <p style={{ color: '#ef4444', marginTop: 12 }}>{error}</p>}
      {loading && <div style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>🤖</div>
        <div>Claude is preparing your questions...</div>
      </div>}

      {questions.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>
            {questions.length} questions for {role}
          </div>
          {questions.map((q, i) => (
            <div key={i} style={{ background: '#1a2234', border: `1px solid ${open === i ? '#6366f1' : 'rgba(99,119,166,0.18)'}`,
              borderRadius: 10, marginBottom: 8, cursor: 'pointer' }}
              onClick={() => setOpen(open === i ? null : i)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px' }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span style={{ background: 'rgba(99,102,241,0.12)', color: '#818cf8', borderRadius: 6,
                    width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
                  <span style={{ fontSize: 14 }}>{q.question}</span>
                </div>
                <span style={{ color: '#475569', fontSize: 12 }}>{open === i ? '▲' : '▼'}</span>
              </div>
              {open === i && (
                <div style={{ padding: '0 16px 14px', borderTop: '1px solid rgba(99,119,166,0.18)' }}>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 10, marginBottom: 4,
                    fontWeight: 600, textTransform: 'uppercase', letterSpacing: .5 }}>Answer Hint</div>
                  <div style={{ fontSize: 13, color: '#818cf8', lineHeight: 1.6,
                    background: 'rgba(99,102,241,0.08)', padding: '8px 12px', borderRadius: 6 }}>
                    {q.hint}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const h2 = { fontSize: 20, fontWeight: 700, marginBottom: 6 }
const sub = { color: '#94a3b8', fontSize: 13, marginBottom: 24 }
const label = { display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6, fontWeight: 500 }
const input = { width: '100%', background: 'rgba(17,24,39,0.55)', border: '1px solid rgba(99,119,166,0.35)',
  borderRadius: 12, padding: '10px 12px', color: '#e2e8f0', fontSize: 14, outline: 'none', boxSizing: 'border-box',
  backdropFilter: 'blur(10px)', boxShadow: 'rgba(0,0,0,0.22) 0 14px 40px -30px' }
const btn = { padding: '10px 22px', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
  color: '#fff', border: 'none', borderRadius: 12, fontWeight: 800, fontSize: 14, cursor: 'pointer',
  boxShadow: 'rgba(99,102,241,0.35) 0 20px 50px -28px' }