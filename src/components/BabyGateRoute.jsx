import { Navigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { useBabyBorn } from '../lib/useBabyBorn'
import Navbar from './Navbar'

export default function BabyGateRoute({ children }) {
  const { user, loading: authLoading } = useAuth()
  const { babyBorn, loading: babyLoading } = useBabyBorn()

  if (authLoading || babyLoading) {
    return (
      <div style={{ padding: 40, textAlign: 'center' }} className="muted">
        Loading…
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!babyBorn) {
    return (
      <div>
        <Navbar />
        <div className="dashboard-shell">
          <div
            className="card"
            style={{
              textAlign: 'center',
              padding: '48px 24px',
              background: 'linear-gradient(135deg, #fdf0e8 0%, #f3e4f5 100%)',
            }}
          >
            <p style={{ fontSize: '2.5rem', margin: 0 }}>🔒</p>
            <h2 style={{ margin: '12px 0 6px' }}>This unlocks after birth</h2>
            <p className="muted">
              Once you confirm your baby has arrived in{' '}
              <strong>Essentials</strong>, this section opens up automatically.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return children
}