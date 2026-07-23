import { useState, useEffect } from 'react'
import { useAuth } from '../lib/AuthContext'
import { supabase } from '../lib/supabaseClient'

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function LaborTools() {
  const { user } = useAuth()

  // ---- Kick Counter ----
  const [kickSessionActive, setKickSessionActive] = useState(false)
  const [kickSessionStart, setKickSessionStart] = useState(null)
  const [kickTimes, setKickTimes] = useState([])
  const [kickHistory, setKickHistory] = useState([])

  // ---- Contraction Timer ----
  const [contractionStart, setContractionStart] = useState(null)
  const [contractions, setContractions] = useState([])

  // Live tick just to force re-renders for elapsed timers
  const [, setTick] = useState(0)

  useEffect(() => {
    if (!kickSessionActive && !contractionStart) return
    const interval = setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(interval)
  }, [kickSessionActive, contractionStart])

  useEffect(() => {
    async function loadHistory() {
      if (!user) return

      const { data: kickData } = await supabase
        .from('kick_sessions')
        .select('*')
        .eq('user_id', user.id)
        .order('started_at', { ascending: false })
        .limit(5)

      setKickHistory(kickData || [])

      const { data: contractionData } = await supabase
        .from('contractions')
        .select('*')
        .eq('user_id', user.id)
        .order('start_time', { ascending: false })
        .limit(10)

      setContractions(contractionData || [])
    }

    loadHistory()
  }, [user])

  // ---- Kick Counter logic ----
  function startKickSession() {
    setKickSessionActive(true)
    setKickSessionStart(new Date())
    setKickTimes([])
  }

  function logKick() {
    const newTimes = [...kickTimes, new Date()]
    setKickTimes(newTimes)

    if (newTimes.length >= 10) {
      finishKickSession(newTimes)
    }
  }

  async function finishKickSession(times = kickTimes) {
    if (times.length === 0) {
      setKickSessionActive(false)
      setKickSessionStart(null)
      return
    }

    const completedAt = new Date()
    const durationSeconds = Math.round((completedAt - kickSessionStart) / 1000)

    const { error } = await supabase.from('kick_sessions').insert([
      {
        user_id: user.id,
        session_date: new Date().toISOString().slice(0, 10),
        started_at: kickSessionStart.toISOString(),
        completed_at: completedAt.toISOString(),
        kick_count: times.length,
        duration_seconds: durationSeconds,
      },
    ])

    if (error) {
      console.error(error)
      alert('Failed to save kick session')
    }

    setKickSessionActive(false)
    setKickSessionStart(null)
    setKickTimes([])

    const { data: updated } = await supabase
      .from('kick_sessions')
      .select('*')
      .eq('user_id', user.id)
      .order('started_at', { ascending: false })
      .limit(5)

    setKickHistory(updated || [])
  }

  const kickElapsedSeconds = kickSessionActive
    ? Math.round((new Date() - kickSessionStart) / 1000)
    : 0

  // ---- Contraction Timer logic ----
  function startContraction() {
    setContractionStart(new Date())
  }

  async function stopContraction() {
    const endTime = new Date()
    const durationSeconds = Math.round((endTime - contractionStart) / 1000)

    const previous = contractions[0]
    const intervalSeconds = previous
      ? Math.round((contractionStart - new Date(previous.start_time)) / 1000)
      : null

    const { error } = await supabase.from('contractions').insert([
      {
        user_id: user.id,
        start_time: contractionStart.toISOString(),
        end_time: endTime.toISOString(),
        duration_seconds: durationSeconds,
        interval_seconds: intervalSeconds,
      },
    ])

    if (error) {
      console.error(error)
      alert('Failed to save contraction')
    }

    setContractionStart(null)

    const { data: updated } = await supabase
      .from('contractions')
      .select('*')
      .eq('user_id', user.id)
      .order('start_time', { ascending: false })
      .limit(10)

    setContractions(updated || [])
  }

  const contractionElapsedSeconds = contractionStart
    ? Math.round((new Date() - contractionStart) / 1000)
    : 0

  // Check the last 3 contractions against a common "5-1-1" style pattern
  const recentThree = contractions.slice(0, 3)
  const patternMatch =
    recentThree.length === 3 &&
    recentThree.every((c) => c.interval_seconds && c.interval_seconds <= 300) &&
    recentThree.every((c) => c.duration_seconds && c.duration_seconds >= 60)

  return (
    <div className="grid-2">
      {/* Kick Counter */}
      <div className="card">
        <p className="eyebrow">👣 Kick Counter</p>
        <h3 style={{ margin: '4px 0 10px' }}>Track fetal movement</h3>
        <p className="muted" style={{ marginBottom: '14px' }}>
          A common method from around week 28: count how long it takes to feel
          10 kicks. If it takes longer than 2 hours, contact your doctor.
        </p>

        {!kickSessionActive ? (
          <button onClick={startKickSession}>▶️ Start Kick Session</button>
        ) : (
          <div>
            <p style={{ fontSize: '2rem', margin: '0 0 4px' }}>
              {kickTimes.length}/10
            </p>
            <p className="muted">Elapsed: {formatDuration(kickElapsedSeconds)}</p>

            <button onClick={logKick} style={{ marginRight: '10px' }}>
              👟 I Felt a Kick
            </button>
            <button onClick={() => finishKickSession()}>⏹️ End Session</button>
          </div>
        )}

        {kickHistory.length > 0 && (
          <div style={{ marginTop: '20px' }}>
            <h4 style={{ marginBottom: '8px' }}>Recent Sessions</h4>
            {kickHistory.map((session) => (
              <div
                key={session.id}
                style={{ padding: '8px 0', borderBottom: '1px solid #eee' }}
              >
                <span>
                  {session.kick_count} kicks in{' '}
                  {formatDuration(session.duration_seconds || 0)}
                </span>
                <br />
                <small className="muted">
                  {new Date(session.started_at).toLocaleDateString()}
                  {session.duration_seconds > 7200 && ' · ⚠️ Took over 2 hours'}
                </small>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Contraction Timer */}
      <div className="card">
        <p className="eyebrow">⏱️ Contraction Timer</p>
        <h3 style={{ margin: '4px 0 10px' }}>Time your contractions</h3>
        <p className="muted" style={{ marginBottom: '14px' }}>
          Tap Start when a contraction begins, Stop when it ends. Many doctors
          reference the "5-1-1" pattern — 5 minutes apart, lasting 1 minute, for
          1 hour — as a general sign of active labor. Always follow your own
          doctor's specific guidance.
        </p>

        {!contractionStart ? (
          <button onClick={startContraction}>▶️ Start Contraction</button>
        ) : (
          <div>
            <p style={{ fontSize: '2rem', margin: '0 0 4px' }}>
              {formatDuration(contractionElapsedSeconds)}
            </p>
            <button onClick={stopContraction}>⏹️ Stop Contraction</button>
          </div>
        )}

        {patternMatch && (
          <div
            style={{
              marginTop: '15px',
              padding: '12px',
              borderRadius: '10px',
              background: '#fff3cd',
            }}
          >
            ⚠️ Your last 3 contractions match a common "time to head to the
            hospital" pattern. Contact your doctor or hospital.
          </div>
        )}

        {contractions.length > 0 && (
          <div style={{ marginTop: '20px' }}>
            <h4 style={{ marginBottom: '8px' }}>Recent Contractions</h4>
            {contractions.map((c) => (
              <div
                key={c.id}
                style={{ padding: '8px 0', borderBottom: '1px solid #eee' }}
              >
                <span>
                  {formatTime(new Date(c.start_time))} · lasted{' '}
                  {formatDuration(c.duration_seconds || 0)}
                </span>
                {c.interval_seconds != null && (
                  <>
                    <br />
                    <small className="muted">
                      {formatDuration(c.interval_seconds)} since previous
                    </small>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}