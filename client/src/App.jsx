import { Routes, Route, Navigate } from 'react-router-dom'
import { useSession } from './auth/SessionProvider'
import ProtectedRoute from './auth/ProtectedRoute'
import LoginPage from './auth/LoginPage'
import SignupPage from './auth/SignupPage'
import LandingPage from './marketing/LandingPage'
import TodayPage from './pages/TodayPage'
import NewRoutinePage from './pages/NewRoutinePage'
import EditRoutinePage from './pages/EditRoutinePage'
import RunRoutinePage from './pages/RunRoutinePage'
import ProfilePage from './pages/ProfilePage'
import SettingsPage from './pages/SettingsPage'

function HomePage() {
  const { session, loading } = useSession()
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p>Loading...</p>
      </div>
    )
  }
  if (session) return <TodayPage />
  return <LandingPage />
}

function AuthRedirect({ children }) {
  const { session, loading } = useSession()
  if (loading) return null
  if (session) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<AuthRedirect><LoginPage /></AuthRedirect>} />
      <Route path="/signup" element={<AuthRedirect><SignupPage /></AuthRedirect>} />

      {/* Protected product routes */}
      <Route path="/routines/new" element={<ProtectedRoute><NewRoutinePage /></ProtectedRoute>} />
      <Route path="/routines/:id" element={<ProtectedRoute><EditRoutinePage /></ProtectedRoute>} />
      <Route path="/routines/:id/run" element={<ProtectedRoute><RunRoutinePage /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
