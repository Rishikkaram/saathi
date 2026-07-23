import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { useBabyBorn } from '../lib/useBabyBorn'

export default function Navbar() {
  const { user, signOut } = useAuth()
  const { babyBorn } = useBabyBorn()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="navbar">
      <div className="brand">
        saathi<span>.</span>
      </div>

      {user && (
        <div
          style={{
            display: 'flex',
            gap: '12px',
            alignItems: 'center',
          }}
        >
          <button
            className="btn-secondary"
            onClick={() => navigate('/dashboard')}
          >
            🏠 Essentials
          </button>

          <button
            className="btn-secondary"
            onClick={() => navigate('/nutrition')}
          >
            🥗 Nutrition
          </button>

          <button
            className="btn-secondary"
            onClick={() => navigate('/partner')}
          >
            ❤️ Partner Hub
          </button>

          <button
            className="btn-secondary"
            onClick={() => navigate('/postpartum')}
            disabled={!babyBorn}
            title={!babyBorn ? 'Unlocks once your baby is born' : ''}
            style={!babyBorn ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
          >
            {babyBorn ? '🌸 Postpartum Hub' : '🔒 Postpartum Hub'}
          </button>

          <button
            className="btn-secondary"
            onClick={() => navigate('/baby')}
            disabled={!babyBorn}
            title={!babyBorn ? 'Unlocks once your baby is born' : ''}
            style={!babyBorn ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
          >
            {babyBorn ? '👶 Baby Hub' : '🔒 Baby Hub'}
          </button>

          <button
            className="btn-secondary"
            onClick={() => navigate('/memories')}
          >
            📖 Memories
          </button>

          <button
            className="btn-secondary"
            onClick={handleSignOut}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}