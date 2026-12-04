import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useSession } from './SessionProvider'
import { apiClient } from '../api/client'

export default function SignupPage() {
  const { signUp, accessToken } = useSession()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setSubmitting(true)
    const { data, error: err } = await signUp(email, password)
    if (err) {
      setSubmitting(false)
      if (err.message?.toLowerCase().includes('already registered') || err.message?.toLowerCase().includes('already been registered')) {
        setError('An account with this email already exists')
      } else {
        setError(err.message)
      }
      return
    }

    // Create profile on backend with the new session token
    const token = data.session?.access_token
    if (token) {
      try {
        await apiClient(token).updateProfile({ name })
      } catch (profileErr) {
        // Profile creation failed but auth succeeded — continue
        console.error('Profile creation failed:', profileErr)
      }
    }

    setSubmitting(false)
    navigate('/')
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Sign up</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              type="text"
              name="name"
              data-testid="name-input"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              name="email"
              data-testid="email-input"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              name="password"
              data-testid="password-input"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
          {error && <p className="error-message">{error}</p>}
          <button type="submit" className="btn btn-primary" data-testid="signup-button" disabled={submitting} style={{ width: '100%' }}>
            {submitting ? 'Signing up...' : 'Sign up'}
          </button>
        </form>
        <p className="auth-link">
          Already have an account? <Link to="/login" data-testid="go-to-login">Log in</Link>
        </p>
      </div>
    </div>
  )
}
