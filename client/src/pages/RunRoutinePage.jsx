import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useApi } from '../api/client'

function getTodayString() {
  const d = new Date()
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0')
}

export default function RunRoutinePage() {
  const { id } = useParams()
  const api = useApi()

  const [routine, setRoutine] = useState(null)
  const [tasks, setTasks] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [timerDone, setTimerDone] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [streak, setStreak] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const intervalRef = useRef(null)

  useEffect(() => {
    api.getRoutine(id)
      .then(r => {
        setRoutine(r)
        const sorted = (r.tasks || []).sort((a, b) => a.sort_order - b.sort_order)
        setTasks(sorted)
        if (sorted.length > 0) {
          setSecondsLeft(sorted[0].duration * 60)
        }
        setLoading(false)
      })
      .catch(err => { setError(err.message); setLoading(false) })

    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [id])

  // Timer logic
  useEffect(() => {
    if (loading || completed || tasks.length === 0) return
    if (timerDone) return

    if (intervalRef.current) clearInterval(intervalRef.current)

    intervalRef.current = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current)
          intervalRef.current = null
          setTimerDone(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [currentIndex, loading, completed, timerDone, tasks.length])

  // Auto-advance
  useEffect(() => {
    if (!timerDone || completed || tasks.length === 0) return
    const current = tasks[currentIndex]
    if (current && current.auto_next) {
      advanceTask()
    }
  }, [timerDone])

  const advanceTask = useCallback(async () => {
    if (currentIndex >= tasks.length - 1) {
      // Last task done — complete routine
      try {
        const result = await api.completeRoutine(id, getTodayString())
        setStreak(result.streak)
      } catch (err) {
        if (err.status === 409) {
          // Already completed today — not an error
          setStreak(routine?.streak || 0)
        } else {
          setError(err.message)
        }
      }
      setCompleted(true)
    } else {
      const nextIndex = currentIndex + 1
      setCurrentIndex(nextIndex)
      setSecondsLeft(tasks[nextIndex].duration * 60)
      setTimerDone(false)
    }
  }, [currentIndex, tasks, id, api, routine])

  function formatTime(secs) {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m}:${String(s).padStart(2, '0')}`
  }

  if (loading) {
    return <div className="page-container" style={{ textAlign: 'center', paddingTop: 80 }}><p>Loading...</p></div>
  }

  if (error) {
    return <div className="page-container" style={{ textAlign: 'center', paddingTop: 80 }}><p className="error-message">{error}</p></div>
  }

  if (tasks.length === 0) {
    return (
      <div className="page-container" style={{ textAlign: 'center', paddingTop: 80 }}>
        <p>This routine has no tasks. Add some first.</p>
        <Link to={`/routines/${id}`} className="btn btn-primary">Edit routine</Link>
      </div>
    )
  }

  if (completed) {
    return (
      <div className="runner-complete">
        <div className="runner-complete-card">
          <div style={{ fontSize: 64, marginBottom: 16 }}>{routine?.icon || '\u{2705}'}</div>
          <h1>Routine complete!</h1>
          <p className="runner-routine-name">{routine?.name}</p>
          <p className="runner-streak">{streak} day streak</p>
          <Link to="/" className="btn btn-primary" style={{ marginTop: 24 }}>Back to Today</Link>
        </div>
      </div>
    )
  }

  const current = tasks[currentIndex]

  return (
    <div className="runner">
      <div className="runner-header">
        <span>{routine?.icon} {routine?.name}</span>
        <span>Step {currentIndex + 1} of {tasks.length}</span>
      </div>

      <div className="runner-task">
        <div className="runner-task-icon">{current.icon}</div>
        <h2 className="runner-task-name">{current.name}</h2>
        {current.notes && <p className="runner-task-notes">{current.notes}</p>}

        <div className="runner-timer">{formatTime(secondsLeft)}</div>

        {timerDone && !current.auto_next && (
          <button
            className="btn btn-primary btn-lg"
            data-testid="next-task-button"
            onClick={advanceTask}
          >
            {currentIndex >= tasks.length - 1 ? 'Done' : 'Next'}
          </button>
        )}
      </div>
    </div>
  )
}
