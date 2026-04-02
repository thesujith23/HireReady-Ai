import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Landing() {
  const nav = useNavigate()
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const features = [
    { icon: '📄', title: 'Resume Scorer', desc: 'Upload resume, get ATS score + line-by-line fix suggestions.' },
    { icon: '🎯', title: 'Interview Coach', desc: 'Enter the role, get 20 targeted questions with answer hints.' },
    { icon: '✉️', title: 'Cover Letter Gen', desc: 'Paste the JD, get a tailored cover letter in 10 seconds.' },
    { icon: '📊', title: 'Track Progress', desc: 'All sessions saved. See how your score improves over time.' },
  ]

  return (
    <div style={{ minHeight: '100vh',
      background: `
        radial-gradient(900px circle at 15% 0%, rgba(99,102,241,0.22), transparent 58%),
        radial-gradient(700px circle at 85% 15%, rgba(139,92,246,0.16), transparent 55%),
        radial-gradient(500px circle at 50% 90%, rgba(99,102,241,0.10), transparent 60%),
        #080c14`,
      color: '#e2e8f0', fontFamily: 'system-ui, sans-serif' }}>
      {/* NAV */}
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: isMobile ? '14px 16px' : '18px 40px', borderBottom: '1px solid rgba(99,119,166,0.18)', background: '#080c14',
        position: 'sticky', top: 0, zIndex: 100, backdropFilter: 'blur(10px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 22 }}>🚀</span>
          <span style={{ fontWeight: 700, fontSize: 16 }}>HireReady<span style={{ color: '#6366f1' }}>AI</span></span>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => nav('/login')} style={btnStyle('ghost')}>Sign in</button>
          {!isMobile && <button onClick={() => nav('/register')} style={btnStyle('primary')}>Get Started Free</button>}
        </div>
      </nav>

      {/* HERO */}
      <div style={{ textAlign: 'center', padding: isMobile ? '56px 16px 32px' : '90px 24px 60px', maxWidth: 720, margin: '0 auto' }}>
        <span style={{ background: 'rgba(99,102,241,0.12)', color: '#818cf8', fontSize: 13,
          fontWeight: 600, padding: '4px 14px', borderRadius: 20 }}>✨ Powered by Claude AI</span>
        <h1 style={{ fontSize: isMobile ? 34 : 52, fontWeight: 800, lineHeight: 1.1, margin: '20px 0 18px',
          background: 'linear-gradient(135deg,#e2e8f0 30%,#6366f1)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Land your dream job<br />with AI in your corner
        </h1>
        <p style={{ fontSize: isMobile ? 15 : 18, color: '#94a3b8', lineHeight: 1.6, marginBottom: 32 }}>
          Score your resume, prep for interviews, and write killer cover letters — all in seconds.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexDirection: isMobile ? 'column' : 'row' }}>
          <button onClick={() => nav('/register')} style={{ ...btnStyle('primary'), width: isMobile ? '100%' : 'auto' }}>🎯 Start for Free</button>
          <button onClick={() => nav('/dashboard')} style={{ ...btnStyle('outline'), width: isMobile ? '100%' : 'auto' }}>👀 See Demo</button>
        </div>
        <p style={{ color: '#475569', fontSize: 13, marginTop: 14 }}>No credit card · 5 free AI calls daily</p>
      </div>

      {/* FEATURES */}
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>
        <h2 style={{ textAlign: 'center', fontSize: 28, fontWeight: 700, marginBottom: 36 }}>
          Everything you need to get hired
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 16 }}>
          {features.map(f => (
            <div key={f.title} style={cardStyle}>
              <div style={{ fontSize: 28, marginBottom: 12 }}>{f.icon}</div>
              <div style={{ fontWeight: 600, marginBottom: 8 }}>{f.title}</div>
              <div style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.6 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* PRICING */}
      <div style={{ maxWidth: 640, margin: '0 auto', padding: '40px 24px' }}>
        <h2 style={{ textAlign: 'center', fontSize: 28, fontWeight: 700, marginBottom: 36 }}>Simple pricing</h2>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 20 }}>
          {[
            { name: 'Free', price: '₹0', perks: ['5 AI calls/day','Resume scorer','Basic interview Qs','No card needed'], pro: false },
            { name: 'Pro', price: '₹299/mo', perks: ['Unlimited AI calls','Detailed resume fix','Company-specific Qs','Cover letter gen','Priority support'], pro: true },
          ].map(p => (
            <div key={p.name} style={{ ...cardStyle, border: `1.5px solid ${p.pro ? '#6366f1' : 'rgba(99,119,166,0.18)'}`,
              background: p.pro ? 'rgba(99,102,241,0.08)' : '#111827' }}>
              <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>{p.name}</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: p.pro ? '#818cf8' : '#e2e8f0', marginBottom: 16 }}>{p.price}</div>
              {p.perks.map(k => (
                <div key={k} style={{ fontSize: 13, color: '#94a3b8', marginBottom: 8, display: 'flex', gap: 8 }}>
                  <span style={{ color: '#10b981' }}>✓</span>{k}
                </div>
              ))}
              <div style={{ marginTop: 20 }}>
                <button onClick={() => nav('/register')} style={{ ...btnStyle(p.pro ? 'primary' : 'outline'), width: '100%' }}>
                  {p.pro ? 'Go Pro' : 'Get Started'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const cardStyle = {
  background: 'linear-gradient(180deg, rgba(17,24,39,0.92), rgba(17,24,39,0.60))',
  border: '1px solid rgba(99,119,166,0.22)',
  borderRadius: 14,
  padding: '20px 24px',
  boxShadow: 'rgba(0,0,0,0.35) 0 18px 60px -30px',
  backdropFilter: 'blur(10px)',
}

function btnStyle(variant) {
  const base = {
    border: 'none',
    borderRadius: 10,
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: 14,
    padding: '11px 22px',
    transition: 'all .15s',
    boxShadow: 'rgba(99,102,241,0.18) 0 10px 30px -12px',
    letterSpacing: 0.2,
  }
  if (variant === 'primary') return { ...base, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: '#fff' }
  if (variant === 'outline') return { ...base, background: 'transparent', color: '#e2e8f0', border: '1px solid rgba(99,119,166,0.35)' }
  return { ...base, background: 'transparent', color: '#94a3b8' }
}