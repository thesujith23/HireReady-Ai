import { useState } from 'react'
import api from '../api/axios'

export default function ResumeTab({ onUsageUpdate }) {
  const isMobile = window.innerWidth < 768
  const [resume, setResume] = useState('')
  const [role, setRole] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const analyze = async () => {
    if (!resume.trim() || !role.trim()) return
    setLoading(true); setResult(null); setError('')
    try {
      const res = await api.post('/ai/analyze-resume', { resumeText: resume, role })
      setResult(res.data)
      onUsageUpdate?.(res.data.usage)
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const colors = { error: '#ef4444', warn: '#f59e0b', ok: '#10b981' }
  const icons = { error: '✗', warn: '⚠', ok: '✓' }

  return (
    <div>
      <h2 style={h2}>Resume Analyzer</h2>
      <p style={sub}>Paste your resume + job role → get ATS score and fix suggestions.</p>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 12, marginBottom: 12 }}>
        <div>
          <label style={labelStyle}>Target Role</label>
          <input value={role} onChange={e => setRole(e.target.value)} placeholder="e.g. Full Stack Developer"
            style={inputStyle} />
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <button onClick={analyze} disabled={!resume || !role || loading} style={primaryBtn}>
            {loading ? '⏳ Analyzing...' : '🔍 Analyze Resume'}
          </button>
        </div>
      </div>

      <label style={labelStyle}>Your Resume</label>
      <textarea value={resume} onChange={e => setResume(e.target.value)}
        placeholder="Paste your resume text here..."
        style={{ ...inputStyle, height: 160, resize: 'vertical', lineHeight: 1.6 }} />

      {error && <p style={{ color: '#ef4444', marginTop: 12 }}>{error}</p>}

      {loading && <div style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>🤖</div>
        <div>Claude AI is reading your resume...</div>
      </div>}

      {result && (
        <div style={{ marginTop: 24 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
            <div style={statCard}>
              <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 4 }}>Resume Score</div>
          <div style={{ fontSize: isMobile ? 34 : 42, fontWeight: 800, color: result.score >= 75 ? '#10b981' : '#f59e0b' }}>{result.score}%</div>
            </div>
            <div style={statCard}>
              <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 4 }}>ATS Score</div>
              <div style={{ fontSize: isMobile ? 34 : 42, fontWeight: 800, color: result.atsScore >= 80 ? '#10b981' : '#f59e0b' }}>{result.atsScore}%</div>
            </div>
          </div>

          {result.issues?.map((iss, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, padding: '10px 12px', borderRadius: 8,
              marginBottom: 8, background: `rgba(${iss.type === 'error' ? '239,68,68' : iss.type === 'warn' ? '245,158,11' : '16,185,129'},0.07)`,
              border: `1px solid rgba(${iss.type === 'error' ? '239,68,68' : iss.type === 'warn' ? '245,158,11' : '16,185,129'},0.15)` }}>
              <span style={{ color: colors[iss.type], fontWeight: 700 }}>{icons[iss.type]}</span>
              <span style={{ fontSize: 13, color: '#94a3b8' }}>{iss.text}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const h2 = { fontSize: 20, fontWeight: 700, marginBottom: 6 }
const sub = { color: '#94a3b8', fontSize: 13, marginBottom: 24 }
const labelStyle = { display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6, fontWeight: 500 }
const inputStyle = { width: '100%', background: '#1a2234', border: '1px solid rgba(99,119,166,0.18)',
  borderRadius: 8, padding: '10px 12px', color: '#e2e8f0', fontSize: 14, outline: 'none', boxSizing: 'border-box' }
const primaryBtn = { width: '100%', padding: '10px', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
  color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 14, cursor: 'pointer' }
const statCard = { background: '#111827', border: '1px solid rgba(99,119,166,0.18)', borderRadius: 10,
  padding: '16px 20px', textAlign: 'center' }