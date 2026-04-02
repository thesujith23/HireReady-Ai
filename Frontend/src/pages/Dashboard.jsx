import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ResumeTab from '../tabs/ResumeTab'
import InterviewTab from '../tabs/InterviewTab'
import CoverLetterTab from '../tabs/CoverLetterTab'
import HistoryTab from '../tabs/HistoryTab'
import api from '../api/axios'
import UpgradeModal from '../components/UpgradeModal'

const TABS = ['Resume Analyzer', 'Interview Prep', 'Cover Letter', 'History']
const ICONS = ['📄', '🎯', '✉️', '📊']

export default function Dashboard() {
  const [tab, setTab] = useState(0)
  const [usage, setUsage] = useState(null)
  const [isMobile, setIsMobile] = useState(window.innerWidth < 900)
  const nav = useNavigate()
  const [showUpgrade, setShowUpgrade] = useState(false) 
  const [isPro, setIsPro] = useState(false)
  const user = JSON.parse(localStorage.getItem('user') || '{"name":"Sujith"}')

  useEffect(() => {
    const loadUserMeta = async () => {
      try {
        const { data } = await api.get('/auth/me')
        const { data: paymentData } = await api.get('/payment/status')

        // Map backend response to usage state (Pro is based on paid Razorpay orders)
        const used = data.aiUsage?.count || 0
        const remaining = paymentData.isPro ? Infinity : (5 - used)
        setIsPro(Boolean(paymentData.isPro))
        setUsage({ plan: data.plan, used, remaining, isPro: Boolean(paymentData.isPro) })
        localStorage.setItem('user', JSON.stringify(data))
      } catch (err) {
        // ignore dashboard meta load errors, AI calls will still show API errors
      }
    }
    loadUserMeta()
  }, [])

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 900)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const handleUsageUpdate = (nextUsage) => {
    if (!nextUsage) return
    setUsage(nextUsage)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    nav('/login')
  }
  const handleUpgradeSuccess = async () => {
    // Refresh Pro flag after successful payment verification
    try {
      const { data } = await api.get('/payment/status')
      setIsPro(Boolean(data.isPro))
      const { data: authData } = await api.get('/auth/me')
      const used = authData.aiUsage?.count || 0
      const remaining = data.isPro ? Infinity : (5 - used)
      setUsage({ plan: authData.plan, used, remaining, isPro: Boolean(data.isPro) })
      localStorage.setItem('user', JSON.stringify(authData))
    } catch {
      // ignore refresh errors
    }
  }
  return (
    <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', minHeight: '100vh', background: '#080c14',
      color: '#e2e8f0', fontFamily: 'system-ui, sans-serif',
      backgroundImage: `
        radial-gradient(900px circle at 10% 0%, rgba(99,102,241,0.22), transparent 58%),
        radial-gradient(700px circle at 90% 20%, rgba(139,92,246,0.16), transparent 55%),
        radial-gradient(500px circle at 50% 90%, rgba(99,102,241,0.10), transparent 60%)`,
      backgroundRepeat: 'no-repeat',
      backgroundSize: 'cover' }}>

      {/* SIDEBAR */}
      <div style={{ width: isMobile ? '100%' : 220, background: 'linear-gradient(180deg, rgba(13,19,32,0.92), rgba(13,19,32,0.58))',
        borderRight: isMobile ? 'none' : '1px solid rgba(99,119,166,0.18)',
        borderBottom: isMobile ? '1px solid rgba(99,119,166,0.18)' : 'none',
        display: 'flex', flexDirection: 'column', padding: isMobile ? '12px 0' : '20px 0', flexShrink: 0,
        position: isMobile ? 'static' : 'sticky', top: 0, height: isMobile ? 'auto' : '100vh',
        boxShadow: isMobile ? 'none' : 'rgba(0,0,0,0.25) 0 20px 70px -45px',
        backdropFilter: 'blur(10px)' }}>

        <div style={{ padding: '0 20px 20px', borderBottom: '1px solid rgba(99,119,166,0.18)',
          marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}
          onClick={() => nav('/')}>
          <span style={{ fontSize: 20 }}>🚀</span>
          <span style={{ fontWeight: 700, fontSize: 15 }}>HireReady<span style={{ color: '#6366f1' }}>AI</span></span>
        </div>

        <div style={{ display: 'flex', flexDirection: isMobile ? 'row' : 'column', overflowX: isMobile ? 'auto' : 'visible' }}>
          {TABS.map((t, i) => (
            <div key={t} onClick={() => setTab(i)} style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px',
              cursor: 'pointer', fontSize: 14, fontWeight: tab === i ? 600 : 400,
              color: tab === i ? '#e2e8f0' : '#94a3b8',
              background: tab === i ? 'rgba(99,102,241,0.12)' : 'transparent',
              borderLeft: isMobile ? 'none' : `3px solid ${tab === i ? '#6366f1' : 'transparent'}`,
              borderBottom: isMobile ? `2px solid ${tab === i ? '#6366f1' : 'transparent'}` : 'none',
              transition: 'all .12s',
              marginBottom: isMobile ? 0 : 2,
              whiteSpace: 'nowrap',
              boxShadow: tab === i ? 'rgba(99,102,241,0.18) 0 12px 40px -18px' : 'none' }}>
              <span style={{ fontSize: 16 }}>{ICONS[i]}</span>{t}
            </div>
          ))}
        </div>

        {/* USER SECTION */}
        <div style={{ marginTop: 'auto', padding: '16px 20px', borderTop: '1px solid rgba(99,119,166,0.18)', display: isMobile ? 'none' : 'block' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%',
              background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 13, fontWeight: 700, color: '#fff' }}>
              {user.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{user.name?.split(' ')[0]}</div>
              <div style={{ fontSize: 11, color: '#475569' }}>
                {usage?.plan === 'pro'
                  ? 'Pro · Unlimited calls'
                  : `Free · ${usage?.remaining ?? 5}/5 calls left`}
              </div>
            </div>
          </div>
          {/* Usage bar */}
          <div style={{ background: '#1a2234', borderRadius: 6, height: 5, marginBottom: 12 }}>
            <div style={{
              background: 'linear-gradient(90deg,#6366f1,#8b5cf6)',
              height: '100%',
              width: usage?.plan === 'pro'
                ? '100%'
                : `${Math.max(0, Math.min(100, ((usage?.used || 0) / 5) * 100))}%`,
              borderRadius: 6,
            }} />
          </div>
          {isPro ? (
            <button
              style={{ width: '100%', padding: '8px', background: 'rgba(99,102,241,0.12)',
                color: '#e2e8f0', border: '1px solid rgba(99,119,166,0.25)', borderRadius: 8,
                fontWeight: 700, fontSize: 13, cursor: 'default', marginBottom: 8 }}
              disabled>
              ✅ Pro Active
            </button>
          ) : (
            <button style={{ width: '100%', padding: '8px', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
              color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: 'pointer', marginBottom: 8 }}
              onClick={() => setShowUpgrade(true)}>
              ⚡ Upgrade to Pro
            </button>
          )}
          <button onClick={logout} style={{ width: '100%', padding: '7px', background: 'transparent',
            color: '#475569', border: '1px solid rgba(99,119,166,0.18)', borderRadius: 8,
            fontSize: 13, cursor: 'pointer' }}>Logout</button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div style={{ flex: 1, overflowY: 'auto', padding: isMobile ? '18px' : '32px' }}>
        <div style={{ maxWidth: 860, margin: '0 auto', background: 'linear-gradient(180deg, rgba(17,24,39,0.80), rgba(17,24,39,0.55))',
          border: '1px solid rgba(99,119,166,0.22)', borderRadius: 16, padding: isMobile ? 16 : 24,
          boxShadow: 'rgba(0,0,0,0.35) 0 26px 70px -45px', backdropFilter: 'blur(10px)' }}>
          {tab === 0 && <ResumeTab onUsageUpdate={handleUsageUpdate} />}
          {tab === 1 && <InterviewTab onUsageUpdate={handleUsageUpdate} />}
          {tab === 2 && <CoverLetterTab onUsageUpdate={handleUsageUpdate} />}
          {tab === 3 && <HistoryTab />}
        </div>
      </div>
      {showUpgrade && (
         <UpgradeModal
           onClose={() => setShowUpgrade(false)}
           onSuccess={handleUpgradeSuccess}
         />
       )}
    </div>
  )
}