import { useState, useEffect } from 'react'
import { useApi } from '../api/client'
import { useSession } from '../auth/SessionProvider'
import AppLayout from '../components/AppLayout'

export default function ProfilePage() {
  const api = useApi()
  const { user } = useSession()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    api.getProfile()
      .then(p => { setProfile(p); setLoading(false) })
      .catch(err => { setError(err.message); setLoading(false) })
  }, [])

  return (
    <AppLayout>
      <div className="page-container">
        <h1>Profile</h1>

        {loading && <p>Loading...</p>}
        {error && <p className="error-message">{error}</p>}

        {profile && (
          <>
            <div className="profile-info">
              <div className="profile-field">
                <span className="profile-label">Name</span>
                <span>{profile.name}</span>
              </div>
              <div className="profile-field">
                <span className="profile-label">Email</span>
                <span>{profile.email || user?.email || ''}</span>
              </div>
            </div>

            <h2 style={{ marginTop: 32 }}>Routines</h2>
            {profile.routines_summary && profile.routines_summary.length > 0 ? (
              <div className="profile-routines">
                {profile.routines_summary.map(r => (
                  <div key={r.routine_id} className="profile-routine-row">
                    <span>{r.name}</span>
                    <span className="routine-streak">{r.streak} day streak</span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#888' }}>No routines yet.</p>
            )}
          </>
        )}
      </div>
    </AppLayout>
  )
}
