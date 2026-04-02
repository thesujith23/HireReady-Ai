import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api/axios'

function Register() {
  const nav = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (password.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      const res = await api.post('/auth/register', { name, email, password })
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      nav('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={pageStyle}>
      <Link to="/" style={{ textDecoration: 'none', color: '#e2e8f0', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 28 }}>
        <span style={{ fontSize: 22 }}>🚀</span>
        <span style={{ fontWeight: 700, fontSize: 16 }}>HireReady<span style={{ color: '#6366f1' }}>AI</span></span>
      </Link>

      <div style={cardStyle}>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Create account 🎉</h2>
        <p style={{ color: '#94a3b8', fontSize: 13, marginBottom: 24 }}>Free forever, no card needed</p>

        <form onSubmit={handleSubmit}>
          <Field label="Full Name" type="text" value={name} onChange={setName} placeholder="Sujith Kumar" />
          <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@email.com" />
          <Field label="Password" type="password" value={password} onChange={setPassword} placeholder="min. 6 characters" />
          {error && <p style={{ color: '#ef4444', fontSize: 13, marginBottom: 12 }}>{error}</p>}
          <button type="submit" disabled={loading} style={submitBtn}>
            {loading ? '⏳ Creating account...' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 18, fontSize: 13, color: '#94a3b8' }}>
          Already have one?{' '}
          <Link to="/login" style={{ color: '#818cf8', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}

function Field({ label, type, value, onChange, placeholder }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 6, fontWeight: 500 }}>{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        style={{
          width: '100%',
          background: 'rgba(17,24,39,0.55)',
          border: '1px solid rgba(99,119,166,0.35)',
          borderRadius: 12,
          padding: '12px 12px',
          color: '#e2e8f0',
          fontSize: 14,
          outline: 'none',
          boxSizing: 'border-box',
          backdropFilter: 'blur(10px)',
          boxShadow: 'rgba(0,0,0,0.25) 0 14px 40px -30px',
        }} />
    </div>
  )
}

const pageStyle = {
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  background: `
    radial-gradient(900px circle at 15% 0%, rgba(99,102,241,0.22), transparent 58%),
    radial-gradient(700px circle at 85% 15%, rgba(139,92,246,0.16), transparent 55%),
    #080c14`,
  color: '#e2e8f0',
  fontFamily: 'system-ui, sans-serif',
  padding: 24,
}
const cardStyle = {
  background: 'linear-gradient(180deg, rgba(17,24,39,0.95), rgba(17,24,39,0.62))',
  border: '1px solid rgba(99,119,166,0.22)',
  borderRadius: 14,
  padding: '28px 32px',
  width: '100%',
  maxWidth: 420,
  boxShadow: 'rgba(0,0,0,0.35) 0 26px 90px -55px',
  backdropFilter: 'blur(10px)',
}
const submitBtn = { width: '100%', padding: '11px', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
  color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: 'pointer',
  boxShadow: 'rgba(99,102,241,0.22) 0 18px 50px -18px' }

export default Register