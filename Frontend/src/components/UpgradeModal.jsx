import { useState } from 'react'
import api from '../api/axios'

export default function UpgradeModal({ onClose, onSuccess }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleUpgrade = async () => {
    setLoading(true)
    setError('')
    
    // Check if Razorpay script is loaded
    if (!window.Razorpay) {
      setError('Razorpay script failed to load. Please refresh the page and try again.')
      setLoading(false)
      return
    }
    
    try {
      const { data } = await api.post('/payment/create-order')

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'HireReadyAI',
        description: 'Pro Plan — Unlimited AI calls',
        order_id: data.orderId,
        handler: async (response) => {
          try {
            await api.post('/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            })
            onSuccess()
            onClose()
          } catch {
            setError('Payment verification failed. Contact support.')
          }
        },
        prefill: {
          name: JSON.parse(localStorage.getItem('user') || '{}').name || '',
          email: JSON.parse(localStorage.getItem('user') || '{}').email || '',
        },
        theme: { color: '#6366f1' },
      }

      const rzp = new window.Razorpay(options)
      rzp.open()
    } catch (err) {
      setError(
        err.response?.data?.details ||
        err.response?.data?.message ||
        'Something went wrong'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
      fontFamily: 'system-ui, sans-serif' }}>
      <div style={{
        background: 'linear-gradient(180deg, rgba(17,24,39,0.96), rgba(17,24,39,0.65))',
        border: '1px solid rgba(99,119,166,0.32)',
        borderRadius: 18,
        padding: 32,
        width: '100%',
        maxWidth: 420,
        boxShadow: 'rgba(0,0,0,0.55) 0 30px 90px -60px',
        backdropFilter: 'blur(12px)',
      }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: '#e2e8f0', margin: 0 }}>Upgrade to Pro ⚡</h2>
            <p style={{ color: '#94a3b8', fontSize: 13, marginTop: 4, marginBottom: 0 }}>Unlock unlimited AI power</p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none',
            color: '#475569', fontSize: 24, cursor: 'pointer', lineHeight: 1 }}>×</button>
        </div>

        <div style={{ textAlign: 'center', padding: '20px 0', marginBottom: 24,
          background: 'linear-gradient(180deg, rgba(99,102,241,0.12), rgba(99,102,241,0.06))',
          borderRadius: 14,
          border: '1px solid rgba(99,102,241,0.22)' }}>
          <div style={{ fontSize: 42, fontWeight: 800, color: '#818cf8' }}>₹299</div>
          <div style={{ color: '#94a3b8', fontSize: 14 }}>per month</div>
        </div>

        {[
          '✅ Unlimited AI calls — no daily limit',
          '✅ Detailed resume fix suggestions',
          '✅ Company-specific interview questions',
          '✅ Cover letter generator',
          '✅ Full session history',
          '✅ Priority support',
        ].map((p, i) => (
          <div key={i} style={{ fontSize: 14, color: '#94a3b8', marginBottom: 10 }}>{p}</div>
        ))}

        {error && <p style={{ color: '#ef4444', fontSize: 13, margin: '12px 0' }}>{error}</p>}

        <button onClick={handleUpgrade} disabled={loading}
          style={{ width: '100%', marginTop: 20, padding: 13,
            background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
            color: '#fff', border: 'none', borderRadius: 10,
            fontWeight: 800, fontSize: 15,
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1,
            boxShadow: 'rgba(99,102,241,0.35) 0 18px 40px -22px' }}>
          {loading ? '⏳ Loading...' : '⚡ Pay ₹299 with Razorpay'}
        </button>

        <p style={{ textAlign: 'center', fontSize: 12, color: '#475569', marginTop: 12, marginBottom: 0 }}>
          Secured by Razorpay · Test mode active
        </p>
      </div>
    </div>
  )
}