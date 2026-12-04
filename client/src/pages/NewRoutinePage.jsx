import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApi } from '../api/client'
import AppLayout from '../components/AppLayout'

const ALL_DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
const DAY_LABELS = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' }

export default function NewRoutinePage() {
  const api = useApi()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [icon, setIcon] = useState('')
  const [startTime, setStartTime] = useState('09:00')
  const [days, setDays] = useState([])
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  function toggleDay(d) {
    setDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d])
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    if (!name.trim()) { setError('Name is required'); return }
    if (days.length === 0) { setError('Select at least one day'); return }

    setSubmitting(true)
    try {
      const routine = await api.createRoutine({
        name: name.trim(),
        icon: icon.trim() || undefined,
        start_time: startTime,
        days
      })
      navigate(`/routines/${routine.id}`)
    } catch (err) {
      setError(err.message)
    }
    setSubmitting(false)
  }

  return (
    <AppLayout>
      <div className="page-container">
        <h1>New routine</h1>
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="routine-name">Name</label>
            <input
              id="routine-name"
              name="name"
              data-testid="routine-name-input"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Morning Routine"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="routine-icon">Emoji icon</label>
            <input
              id="routine-icon"
              name="icon"
              value={icon}
              onChange={e => setIcon(e.target.value)}
              placeholder="\u{1F305}"
            />
          </div>
          <div className="form-group">
            <label htmlFor="routine-start-time">Start time</label>
            <input
              id="routine-start-time"
              name="start_time"
              type="time"
              value={startTime}
              onChange={e => setStartTime(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Days</label>
            <div className="days-row">
              {ALL_DAYS.map(d => (
                <label key={d} className={`day-chip ${days.includes(d) ? 'active' : ''}`}>
                  <input
                    type="checkbox"
                    name="days"
                    value={d}
                    checked={days.includes(d)}
                    onChange={() => toggleDay(d)}
                    style={{ display: 'none' }}
                  />
                  {DAY_LABELS[d]}
                </label>
              ))}
            </div>
          </div>
          {error && <p className="error-message">{error}</p>}
          <button type="submit" className="btn btn-primary" data-testid="save-routine-button" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save'}
          </button>
        </form>
      </div>
    </AppLayout>
  )
}
