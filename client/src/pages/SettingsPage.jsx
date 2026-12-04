import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApi } from '../api/client'
import { useSession } from '../auth/SessionProvider'
import AppLayout from '../components/AppLayout'

export default function SettingsPage() {
  const api = useApi()
  const { signOut } = useSession()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    api.getProfile()
      .then(p => { setName(p.name || ''); setLoading(false) })
      .catch(err => { setError(err.message); setLoading(false) })
  }, [])

  async function handleSave(e) {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    setSaving(true)
    try {
      await api.updateProfile({ name: name.trim() })
      setSuccess(true)
    } catch (err) {
      setError(err.message)
    }
    setSaving(false)
  }

  async function handleLogout() {
    await signOut()
    navigate('/login')
  }

  return (
    <AppLayout>
      <div className="page-container">
        <h1>Settings</h1>

        {loading && <p>Loading...</p>}

        {!loading && (
          <form onSubmit={handleSave} className="form">
            <div className="form-group">
              <label htmlFor="settings-name">Display name</label>
              <input
                id="settings-name"
                name="name"
                data-testid="name-input"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </div>
            {error && <p className="error-message">{error}</p>}
            {success && <p className="success-message">Name updated.</p>}
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
          </form>
        )}

        <hr style={{ margin: '40px 0', border: 'none', borderTop: '1px solid #e5e7eb' }} />

        <button onClick={handleLogout} data-testid="logout-button" className="btn btn-danger">
          Log out
        </button>
      </div>
    </AppLayout>
  )
}
