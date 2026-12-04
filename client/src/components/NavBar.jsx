import { Link, useNavigate } from 'react-router-dom'
import { useSession } from '../auth/SessionProvider'
import { useApi } from '../api/client'
import { useState, useEffect } from 'react'

export default function NavBar() {
  const { signOut } = useSession()
  const navigate = useNavigate()
  const api = useApi()
  const [name, setName] = useState('')

  useEffect(() => {
    api.getProfile().then(p => setName(p.name || '')).catch(() => {})
  }, [])

  async function handleLogout() {
    await signOut()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">TimeRoutine</Link>
        <div className="navbar-links">
          <Link to="/">Today</Link>
          <Link to="/profile">Profile</Link>
          <Link to="/settings">Settings</Link>
          {name && <span className="navbar-user">{name}</span>}
          <button onClick={handleLogout} data-testid="logout-button" className="btn-link">Log out</button>
        </div>
      </div>
    </nav>
  )
}
