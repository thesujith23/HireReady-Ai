import { useState } from 'react'
import api from '../api/axios'

function CoverLetterTab({ onUsageUpdate }) {
  const isMobile = window.innerWidth < 768
  const [jd, setJd] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [letter, setLetter] = useState('')
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  const generate = async () => {
    if (!jd.trim()) return
    setLoading(true); setLetter(''); setError('')
    try {
      const res = await api.post('/ai/cover-letter', { jobDescription: jd, userName: name })
      setLetter(res.data.letter)
      onUsageUpdate?.(res.data.usage)
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const copy = () => {
    navigator.clipboard.writeText(letter)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div>
      <h2 style={h2}>Cover Letter Generator</h2>
      <p style={sub}>Paste the job description → get a tailored cover letter in seconds.</p>

      <div style={{ marginBottom: 14 }}>
        <label style={lbl}>Your Name</label>
        <input value={name} onChange={e => setName(e.target.value)}
          placeholder="Sujith Kumar" style={inp} />
      </div>
      <div style={{ marginBottom: 14 }}>
        <label style={lbl}>Job Description *</label>
        <textarea value={jd} onChange={e => setJd(e.target.value)}
          placeholder="Paste the full job description here..."
          style={{ ...inp, height: 130, resize: 'vertical', lineHeight: 1.6 }} />
      </div>
      <button onClick={generate} disabled={!jd || loading} style={btn}>
        {loading ? '⏳ Writing...' : '✉️ Generate Cover Letter'}
      </button>

      {error && <p style={{ color: '#ef4444', marginTop: 12 }}>{error}</p>}
      {loading && <div style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>🤖</div>
        <div>Claude is writing your letter...</div>
      </div>}

      {letter && (
        <div style={{ marginTop: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', marginBottom: 10, gap: 8, flexDirection: isMobile ? 'column' : 'row' }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>Your Cover Letter</div>
            <button onClick={copy} style={{ ...btn, padding: '6px 16px', fontSize: 13 }}>
              {copied ? '✓ Copied!' : '📋 Copy'}
            </button>
          </div>
          <div style={{ background: '#1a2234', border: '1px solid rgba(99,119,166,0.18)',
            borderRadius: 10, padding: '18px 20px', fontSize: 13, color: '#94a3b8',
            lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{letter}</div>
        </div>
      )}
    </div>
  )
}

const h2 = { fontSize: 20, fontWeight: 700, marginBottom: 6 }
const sub = { color: '#94a3b8', fontSize: 13, marginBottom: 24 }
const lbl = { display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6, fontWeight: 500 }
const inp = { width: '100%', background: 'rgba(17,24,39,0.55)', border: '1px solid rgba(99,119,166,0.35)',
  borderRadius: 12, padding: '10px 12px', color: '#e2e8f0', fontSize: 14, outline: 'none', boxSizing: 'border-box',
  backdropFilter: 'blur(10px)', boxShadow: 'rgba(0,0,0,0.22) 0 14px 40px -30px' }
const btn = { padding: '10px 22px', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
  color: '#fff', border: 'none', borderRadius: 12, fontWeight: 800, fontSize: 14, cursor: 'pointer',
  boxShadow: 'rgba(99,102,241,0.35) 0 20px 50px -28px' }

export default CoverLetterTab