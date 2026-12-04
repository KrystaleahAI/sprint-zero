import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useApi } from '../api/client'
import AppLayout from '../components/AppLayout'

function getTodayString() {
  const d = new Date()
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0')
}

export default function TodayPage() {
  const api = useApi()
  const [routines, setRoutines] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    api.getRoutines(getTodayString())
      .then(data => { setRoutines(data); setLoading(false) })
      .catch(err => { setError(err.message); setLoading(false) })
  }, [])

  return (
    <AppLayout>
      <div className="page-container">
        <div className="page-header">
          <h1>Today</h1>
          <Link to="/routines/new" className="btn btn-primary" data-testid="new-routine-button">
            + New routine
          </Link>
        </div>

        {loading && <p>Loading routines...</p>}
        {error && <p className="error-message">{error}</p>}

        {!loading && !error && routines.length === 0 && (
          <div className="empty-state">
            <p>No routines for today. Create one?</p>
            <Link to="/routines/new" className="btn btn-primary">Create your first routine</Link>
          </div>
        )}

        {!loading && routines.map(r => (
          <div key={r.id} className="routine-card">
            <Link to={`/routines/${r.id}`} className="routine-card-link">
              <div className="routine-card-left">
                <span className="routine-icon">{r.icon}</span>
                <div>
                  <div className="routine-name">{r.name}</div>
                  <div className="routine-meta">
                    {r.start_time} &middot; {r.task_count} tasks &middot; {r.total_duration} min
                  </div>
                </div>
              </div>
            </Link>
            <div className="routine-card-right">
              <span className="routine-streak">{r.streak} day streak</span>
              {r.completed_today ? (
                <span className="badge-done">Done</span>
              ) : (
                <Link
                  to={`/routines/${r.id}/run`}
                  className="btn btn-primary btn-sm"
                  data-testid="start-routine-button"
                >
                  Start
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </AppLayout>
  )
}
