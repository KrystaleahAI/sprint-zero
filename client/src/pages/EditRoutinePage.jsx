import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useApi } from '../api/client'
import AppLayout from '../components/AppLayout'

const ALL_DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
const DAY_LABELS = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' }

export default function EditRoutinePage() {
  const { id } = useParams()
  const api = useApi()
  const navigate = useNavigate()

  const [routine, setRoutine] = useState(null)
  const [name, setName] = useState('')
  const [icon, setIcon] = useState('')
  const [startTime, setStartTime] = useState('09:00')
  const [days, setDays] = useState([])
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  // New task form
  const [newTaskName, setNewTaskName] = useState('')
  const [newTaskIcon, setNewTaskIcon] = useState('')
  const [newTaskDuration, setNewTaskDuration] = useState('')
  const [newTaskAutoNext, setNewTaskAutoNext] = useState(false)
  const [newTaskNotes, setNewTaskNotes] = useState('')
  const [taskError, setTaskError] = useState(null)

  useEffect(() => {
    loadRoutine()
  }, [id])

  async function loadRoutine() {
    try {
      const r = await api.getRoutine(id)
      setRoutine(r)
      setName(r.name)
      setIcon(r.icon || '')
      setStartTime(r.start_time || '09:00')
      setDays(r.days || [])
      setTasks(r.tasks || [])
      setLoading(false)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  function toggleDay(d) {
    setDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d])
  }

  async function handleSaveRoutine(e) {
    e.preventDefault()
    setError(null)
    if (!name.trim()) { setError('Name is required'); return }
    if (days.length === 0) { setError('Select at least one day'); return }
    setSaving(true)
    try {
      await api.updateRoutine(id, { name: name.trim(), icon: icon.trim() || undefined, start_time: startTime, days })
      setError(null)
    } catch (err) {
      setError(err.message)
    }
    setSaving(false)
  }

  async function handleAddTask(e) {
    e.preventDefault()
    setTaskError(null)
    if (!newTaskName.trim()) { setTaskError('Task name is required'); return }
    if (!newTaskDuration || parseInt(newTaskDuration) < 1) { setTaskError('Duration must be at least 1 minute'); return }

    try {
      const task = await api.createTask(id, {
        name: newTaskName.trim(),
        icon: newTaskIcon.trim() || undefined,
        duration: parseInt(newTaskDuration),
        auto_next: newTaskAutoNext,
        notes: newTaskNotes.trim()
      })
      setTasks(prev => [...prev, task])
      setNewTaskName('')
      setNewTaskIcon('')
      setNewTaskDuration('')
      setNewTaskAutoNext(false)
      setNewTaskNotes('')
    } catch (err) {
      setTaskError(err.message)
    }
  }

  async function handleDeleteTask(taskId) {
    try {
      await api.deleteTask(id, taskId)
      setTasks(prev => prev.filter(t => t.id !== taskId))
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleMoveTask(index, direction) {
    const newTasks = [...tasks]
    const swapIndex = index + direction
    if (swapIndex < 0 || swapIndex >= newTasks.length) return

    const temp = newTasks[index]
    newTasks[index] = newTasks[swapIndex]
    newTasks[swapIndex] = temp

    setTasks(newTasks)

    try {
      await api.updateTask(id, newTasks[index].id, { sort_order: index })
      await api.updateTask(id, newTasks[swapIndex].id, { sort_order: swapIndex })
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDeleteRoutine() {
    if (!window.confirm('Are you sure you want to delete this routine? This cannot be undone.')) return
    try {
      await api.deleteRoutine(id)
      navigate('/')
    } catch (err) {
      setError(err.message)
    }
  }

  if (loading) return <AppLayout><div className="page-container"><p>Loading...</p></div></AppLayout>

  return (
    <AppLayout>
      <div className="page-container">
        <h1>Edit routine</h1>

        {/* Routine metadata form */}
        <form onSubmit={handleSaveRoutine} className="form" style={{ marginBottom: 32 }}>
          <div className="form-group">
            <label htmlFor="routine-name">Name</label>
            <input
              id="routine-name"
              name="name"
              data-testid="routine-name-input"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="routine-icon">Emoji icon</label>
            <input id="routine-icon" name="icon" value={icon} onChange={e => setIcon(e.target.value)} />
          </div>
          <div className="form-group">
            <label htmlFor="routine-start-time">Start time</label>
            <input id="routine-start-time" name="start_time" type="time" value={startTime} onChange={e => setStartTime(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Days</label>
            <div className="days-row">
              {ALL_DAYS.map(d => (
                <label key={d} className={`day-chip ${days.includes(d) ? 'active' : ''}`}>
                  <input type="checkbox" name="days" value={d} checked={days.includes(d)} onChange={() => toggleDay(d)} style={{ display: 'none' }} />
                  {DAY_LABELS[d]}
                </label>
              ))}
            </div>
          </div>
          {error && <p className="error-message">{error}</p>}
          <div style={{ display: 'flex', gap: 12 }}>
            <button type="submit" className="btn btn-primary" data-testid="save-routine-button" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button type="button" className="btn btn-danger" onClick={handleDeleteRoutine}>
              Delete routine
            </button>
          </div>
        </form>

        {/* Tasks list */}
        <h2>Tasks ({tasks.length})</h2>
        {tasks.length === 0 && <p style={{ color: '#888' }}>No tasks yet. Add one below.</p>}
        <div className="task-list">
          {tasks.map((t, i) => (
            <div key={t.id} className="task-item">
              <div className="task-item-left">
                <span className="task-icon">{t.icon}</span>
                <div>
                  <strong>{t.name}</strong>
                  <div className="task-meta">
                    {t.duration} min {t.auto_next ? ' \u00B7 auto-next' : ''} {t.notes ? ` \u00B7 ${t.notes}` : ''}
                  </div>
                </div>
              </div>
              <div className="task-item-actions">
                <button onClick={() => handleMoveTask(i, -1)} disabled={i === 0} className="btn-icon" title="Move up">&uarr;</button>
                <button onClick={() => handleMoveTask(i, 1)} disabled={i === tasks.length - 1} className="btn-icon" title="Move down">&darr;</button>
                <button onClick={() => handleDeleteTask(t.id)} className="btn-icon btn-icon-danger" title="Delete">x</button>
              </div>
            </div>
          ))}
        </div>

        {/* Add task form */}
        <h3 style={{ marginTop: 24 }}>Add task</h3>
        <form onSubmit={handleAddTask} className="form">
          <div className="form-row">
            <div className="form-group" style={{ flex: 2 }}>
              <label htmlFor="task-name">Task name</label>
              <input id="task-name" name="name" value={newTaskName} onChange={e => setNewTaskName(e.target.value)} placeholder="Make bed" required />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label htmlFor="task-duration">Duration (min)</label>
              <input id="task-duration" name="duration" type="number" min="1" value={newTaskDuration} onChange={e => setNewTaskDuration(e.target.value)} placeholder="5" required />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label htmlFor="task-icon">Icon</label>
              <input id="task-icon" name="icon" value={newTaskIcon} onChange={e => setNewTaskIcon(e.target.value)} placeholder="\u2705" />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="task-notes">Notes (optional)</label>
            <textarea id="task-notes" name="notes" value={newTaskNotes} onChange={e => setNewTaskNotes(e.target.value)} rows={2} />
          </div>
          <div className="form-group">
            <label className="checkbox-label">
              <input type="checkbox" name="auto_next" checked={newTaskAutoNext} onChange={e => setNewTaskAutoNext(e.target.checked)} />
              Auto-advance to next task
            </label>
          </div>
          {taskError && <p className="error-message">{taskError}</p>}
          <button type="submit" className="btn btn-secondary" data-testid="add-task-button">Add task</button>
        </form>
      </div>
    </AppLayout>
  )
}
