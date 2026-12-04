import { Navigate } from 'react-router-dom'
import { useSession } from './SessionProvider'

export default function ProtectedRoute({ children }) {
  const { session, loading } = useSession()

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p>Loading...</p>
      </div>
    )
  }

  if (!session) {
    return <Navigate to="/login" replace />
  }

  return children
}
