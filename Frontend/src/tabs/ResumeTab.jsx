import { useState } from 'react'
import api from '../api/axios'

export default function ResumeTab({ onUsageUpdate }) {
  const isMobile = window.innerWidth < 768
  const [role, setRole] = useState('')
  const [pdfUrl, setPdfUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const [pdfName, setPdfName] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
  const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

  const uploadPdfToCloudinary = async (file) => {
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
      throw new Error('Cloudinary is not configured. Add VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET.')
    }

    const formData = new FormData()
    formData.append('file', file)
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET)
    formData.append('resource_type', 'raw')

    const url = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/upload`
    const res = await fetch(url, {
      method: 'POST',
      body: formData,
    })

    if (!res.ok) {
      const text = await res.text()
      throw new Error(`Cloudinary upload failed (${res.status}): ${text}`)
    }

    const data = await res.json()
    if (!data?.secure_url) {
      throw new Error('Cloudinary upload succeeded but no secure_url returned.')
    }

    return data.secure_url
  }

  const analyze = async () => {
    if (!pdfUrl || !role.trim()) return
    setLoading(true); setResult(null); setError('')
    try {
      const res = await api.post('/ai/analyze-resume', { resumePdfUrl: pdfUrl, role })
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
      <p style={sub}>Upload your resume PDF + job role → get ATS score and fix suggestions.</p>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 12, marginBottom: 12 }}>
        <div>
          <label style={labelStyle}>Target Role</label>
          <input value={role} onChange={e => setRole(e.target.value)} placeholder="e.g. Full Stack Developer"
            style={inputStyle} />
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <button onClick={analyze} disabled={!pdfUrl || !role || loading || uploading} style={primaryBtn}>
            {loading ? '⏳ Analyzing...' : '🔍 Analyze Resume'}
          </button>
        </div>
      </div>

      <label style={labelStyle}>Resume PDF</label>
      <div style={{ marginBottom: 8 }}>
        <label
          style={{
            display: 'block',
            cursor: 'pointer',
            width: '100%',
            padding: '14px 14px',
            borderRadius: 12,
            border: `1px dashed rgba(99,119,166,0.55)`,
            background: 'rgba(17,24,39,0.55)',
            boxShadow: 'rgba(0,0,0,0.28) 0 18px 60px -30px',
          }}
        >
          <input
            type="file"
            accept="application/pdf,.pdf"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              setPdfName(file?.name || '')
              setPdfUrl('')
              setError('')
              if (!file) return
              if (!file.type.includes('pdf') && !file.name.toLowerCase().endsWith('.pdf')) {
                setError('Please upload a valid PDF file.')
                return
              }
              setUploading(true)
              try {
                const url = await uploadPdfToCloudinary(file)
                setPdfUrl(url)
              } catch (err) {
                setError(err.message || 'Cloudinary upload failed.')
              } finally {
                setUploading(false)
              }
            }}
            style={{ display: 'none' }}
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ fontSize: 18 }}>📄</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#e2e8f0' }}>
                  {uploading ? 'Uploading...' : pdfUrl ? 'PDF ready' : 'Upload resume PDF'}
                </div>
                <div style={{ fontSize: 12, color: '#94a3b8' }}>Max size depends on your Cloudinary preset</div>
              </div>
            </div>
            <div style={{
              fontSize: 12,
              color: '#818cf8',
              border: '1px solid rgba(99,102,241,0.35)',
              padding: '6px 10px',
              borderRadius: 999,
              whiteSpace: 'nowrap'
            }}>
              {pdfName ? 'Selected' : 'Browse'}
            </div>
          </div>
        </label>

        {pdfName && (
          <div style={{ marginTop: 10, fontSize: 13, color: '#94a3b8' }}>
            Selected: {pdfName}
          </div>
        )}
      </div>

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
const inputStyle = { width: '100%', background: 'rgba(17,24,39,0.55)', border: '1px solid rgba(99,119,166,0.35)',
  borderRadius: 12, padding: '10px 12px', color: '#e2e8f0', fontSize: 14, outline: 'none', boxSizing: 'border-box',
  backdropFilter: 'blur(10px)', boxShadow: 'rgba(0,0,0,0.22) 0 14px 40px -30px' }
const primaryBtn = { width: '100%', padding: '10px', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
  color: '#fff', border: 'none', borderRadius: 12, fontWeight: 800, fontSize: 14, cursor: 'pointer',
  boxShadow: 'rgba(99,102,241,0.35) 0 20px 50px -28px' }
const statCard = { background: 'linear-gradient(180deg, rgba(17,24,39,0.92), rgba(17,24,39,0.60))',
  border: '1px solid rgba(99,119,166,0.25)', borderRadius: 14,
  padding: '16px 20px', textAlign: 'center', backdropFilter: 'blur(10px)',
  boxShadow: 'rgba(0,0,0,0.28) 0 22px 70px -55px' }