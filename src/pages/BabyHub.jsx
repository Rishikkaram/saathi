import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import { useAuth } from '../lib/AuthContext'
import { supabase } from '../lib/supabaseClient'

// General immunization schedule for the first year.
// Based on common national schedules — always confirm exact dates
// with your pediatrician, as timing can vary or shift for health reasons.
const VACCINE_SCHEDULE = [
  { id: 'bcg', name: 'BCG', ageLabel: 'At Birth', ageDays: 0 },
  { id: 'hepb1', name: 'Hepatitis B - Birth Dose', ageLabel: 'At Birth', ageDays: 0 },
  { id: 'opv0', name: 'OPV - 0 Dose', ageLabel: 'At Birth', ageDays: 0 },
  { id: 'opv1', name: 'OPV - 1', ageLabel: '6 Weeks', ageDays: 42 },
  { id: 'penta1', name: 'Pentavalent - 1', ageLabel: '6 Weeks', ageDays: 42 },
  { id: 'rvv1', name: 'Rotavirus - 1', ageLabel: '6 Weeks', ageDays: 42 },
  { id: 'pcv1', name: 'PCV - 1', ageLabel: '6 Weeks', ageDays: 42 },
  { id: 'opv2', name: 'OPV - 2', ageLabel: '10 Weeks', ageDays: 70 },
  { id: 'penta2', name: 'Pentavalent - 2', ageLabel: '10 Weeks', ageDays: 70 },
  { id: 'rvv2', name: 'Rotavirus - 2', ageLabel: '10 Weeks', ageDays: 70 },
  { id: 'opv3', name: 'OPV - 3', ageLabel: '14 Weeks', ageDays: 98 },
  { id: 'penta3', name: 'Pentavalent - 3', ageLabel: '14 Weeks', ageDays: 98 },
  { id: 'rvv3', name: 'Rotavirus - 3', ageLabel: '14 Weeks', ageDays: 98 },
  { id: 'pcv2', name: 'PCV - 2', ageLabel: '14 Weeks', ageDays: 98 },
  { id: 'mr1', name: 'Measles-Rubella - 1', ageLabel: '9 Months', ageDays: 270 },
  { id: 'pcvb', name: 'PCV Booster', ageLabel: '9 Months', ageDays: 270 },
  { id: 'vitA1', name: 'Vitamin A - 1st Dose', ageLabel: '9 Months', ageDays: 270 },
]

// Visit labels in schedule order, used to group vaccines into dropdowns
const VACCINE_GROUPS = ['At Birth', '6 Weeks', '10 Weeks', '14 Weeks', '9 Months']

// General developmental milestone schedule for the first year.
// General guidance only — every baby develops at their own pace.
const MILESTONE_SCHEDULE = [
  { id: 'm2_smile', name: 'Smiles at people', ageLabel: '2 Months', ageDays: 60 },
  { id: 'm2_calm', name: 'Calms self briefly / brings hands to mouth', ageLabel: '2 Months', ageDays: 60 },
  { id: 'm2_watch', name: 'Tries to look at parent / tracks with eyes', ageLabel: '2 Months', ageDays: 60 },
  { id: 'm4_smile', name: 'Smiles spontaneously', ageLabel: '4 Months', ageDays: 120 },
  { id: 'm4_babble', name: 'Begins to babble', ageLabel: '4 Months', ageDays: 120 },
  { id: 'm4_head', name: 'Holds head steady without support', ageLabel: '4 Months', ageDays: 120 },
  { id: 'm6_roll', name: 'Rolls over both ways', ageLabel: '6 Months', ageDays: 180 },
  { id: 'm6_recognize', name: 'Recognizes familiar faces', ageLabel: '6 Months', ageDays: 180 },
  { id: 'm6_reach', name: 'Reaches for and grabs objects', ageLabel: '6 Months', ageDays: 180 },
  { id: 'm9_sit', name: 'Sits without support', ageLabel: '9 Months', ageDays: 270 },
  { id: 'm9_crawl', name: 'Starts crawling', ageLabel: '9 Months', ageDays: 270 },
  { id: 'm9_pull', name: 'Pulls up to stand', ageLabel: '9 Months', ageDays: 270 },
  { id: 'm12_walk', name: 'Cruises furniture or takes first steps', ageLabel: '12 Months', ageDays: 365 },
  { id: 'm12_word', name: 'Says one or two words (e.g. "mama")', ageLabel: '12 Months', ageDays: 365 },
  { id: 'm12_wave', name: 'Waves bye-bye / points at things', ageLabel: '12 Months', ageDays: 365 },
]

const MILESTONE_GROUPS = ['2 Months', '4 Months', '6 Months', '9 Months', '12 Months']

function addDays(date, days) {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

function formatDate(date) {
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

// Returns healthy ranges that shift as the baby gets older.
// Rough, general guidance only — not medical advice.
function getAgeNorms(ageMonths) {
  if (ageMonths < 1) {
    return {
      feedsMin: 8, feedsMax: 12,
      sleepMin: 14, sleepMax: 17,
      wetMin: 6, wetMax: 8,
      dirtyMin: 3,
    }
  } else if (ageMonths < 3) {
    return {
      feedsMin: 7, feedsMax: 9,
      sleepMin: 14, sleepMax: 16,
      wetMin: 5, wetMax: 6,
      dirtyMin: 2,
    }
  } else if (ageMonths < 6) {
    return {
      feedsMin: 5, feedsMax: 7,
      sleepMin: 12, sleepMax: 15,
      wetMin: 4, wetMax: 6,
      dirtyMin: 1,
    }
  } else {
    return {
      feedsMin: 3, feedsMax: 5,
      sleepMin: 12, sleepMax: 14,
      wetMin: 4, wetMax: 6,
      dirtyMin: 1,
    }
  }
}

export default function BabyHub() {
  const { user } = useAuth()

  const [activeTab, setActiveTab] = useState('daily') // 'daily' | 'growth' | 'ai'

  const [loading, setLoading] = useState(true)
  const [babyBirthDate, setBabyBirthDate] = useState('')

  // --- Daily Care state ---
  const [feeds, setFeeds] = useState(0)
  const [sleepHours, setSleepHours] = useState('')
  const [wetDiapers, setWetDiapers] = useState(0)
  const [dirtyDiapers, setDirtyDiapers] = useState(0)

  // vaccineStatus: { [vaccine_id]: { completed, date_given } }
  const [vaccineStatus, setVaccineStatus] = useState({})

  // --- Growth tab state ---
  const [weightInput, setWeightInput] = useState('')
  const [heightInput, setHeightInput] = useState('')
  const [logDate, setLogDate] = useState(new Date().toISOString().slice(0, 10))
  const [growthLogs, setGrowthLogs] = useState([])
  const [savingGrowth, setSavingGrowth] = useState(false)

  // milestoneStatus: { [milestone_id]: { completed, date_achieved } }
  const [milestoneStatus, setMilestoneStatus] = useState({})

  // --- Ask Saathi (AI) tab state ---
  const [babyQuestion, setBabyQuestion] = useState('')
  const [babyAiResponse, setBabyAiResponse] = useState('')
  const [askingAI, setAskingAI] = useState(false)

  // Load everything from Supabase on mount
  useEffect(() => {
    async function loadBabyInfo() {
      if (!user) return

      const { data } = await supabase
        .from('baby_info')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle()

      if (data?.baby_birth_date) {
        setBabyBirthDate(data.baby_birth_date)
      }

      const { data: vaccineData } = await supabase
        .from('vaccinations')
        .select('*')
        .eq('user_id', user.id)

      if (vaccineData) {
        const statusMap = {}
        vaccineData.forEach((row) => {
          statusMap[row.vaccine_id] = {
            completed: row.completed,
            date_given: row.date_given,
          }
        })
        setVaccineStatus(statusMap)
      }

      const { data: milestoneData } = await supabase
        .from('milestones')
        .select('*')
        .eq('user_id', user.id)

      if (milestoneData) {
        const milestoneMap = {}
        milestoneData.forEach((row) => {
          milestoneMap[row.milestone_id] = {
            completed: row.completed,
            date_achieved: row.date_achieved,
          }
        })
        setMilestoneStatus(milestoneMap)
      }

      const { data: growthData } = await supabase
        .from('growth_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('log_date', { ascending: false })

      setGrowthLogs(growthData || [])

      setLoading(false)
    }

    loadBabyInfo()
  }, [user])

  async function saveBabyBirthDate(date) {
    setBabyBirthDate(date)

    if (!user) return

    const { error } = await supabase
      .from('baby_info')
      .upsert({
        user_id: user.id,
        baby_birth_date: date,
      })

    if (error) {
      console.error(error)
      alert('Failed to save birth date')
    }
  }

  async function toggleVaccine(vaccineId, completed) {
    const dateGiven = completed
      ? new Date().toISOString().slice(0, 10)
      : null

    setVaccineStatus((prev) => ({
      ...prev,
      [vaccineId]: { completed, date_given: dateGiven },
    }))

    if (!user) return

    const { error } = await supabase
      .from('vaccinations')
      .upsert(
        {
          user_id: user.id,
          vaccine_id: vaccineId,
          completed,
          date_given: dateGiven,
        },
        { onConflict: 'user_id,vaccine_id' }
      )

    if (error) {
      console.error(error)
      alert('Failed to save vaccination status')
    }
  }

  async function toggleMilestone(milestoneId, completed) {
    const dateAchieved = completed
      ? new Date().toISOString().slice(0, 10)
      : null

    setMilestoneStatus((prev) => ({
      ...prev,
      [milestoneId]: { completed, date_achieved: dateAchieved },
    }))

    if (!user) return

    const { error } = await supabase
      .from('milestones')
      .upsert(
        {
          user_id: user.id,
          milestone_id: milestoneId,
          completed,
          date_achieved: dateAchieved,
        },
        { onConflict: 'user_id,milestone_id' }
      )

    if (error) {
      console.error(error)
      alert('Failed to save milestone status')
    }
  }

  async function saveGrowthLog() {
    if (!weightInput && !heightInput) {
      alert('Enter a weight or height to log')
      return
    }

    setSavingGrowth(true)

    const { error } = await supabase
      .from('growth_logs')
      .insert([
        {
          user_id: user.id,
          log_date: logDate,
          weight_kg: weightInput ? Number(weightInput) : null,
          height_cm: heightInput ? Number(heightInput) : null,
        },
      ])

    setSavingGrowth(false)

    if (error) {
      console.error(error)
      alert('Failed to save growth entry')
      return
    }

    const { data: updatedLogs } = await supabase
      .from('growth_logs')
      .select('*')
      .eq('user_id', user.id)
      .order('log_date', { ascending: false })

    setGrowthLogs(updatedLogs || [])
    setWeightInput('')
    setHeightInput('')
  }

  async function askBabyAI() {
    if (!babyQuestion) {
      alert('Please enter a question')
      return
    }

    setAskingAI(true)

    try {
      const response = await fetch(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_OPENROUTER_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'openai/gpt-4o-mini',
            messages: [
              {
                role: 'system',
                content: `
You are Saathi Baby AI.

You help parents with questions about their baby (0-1 year old),
covering feeding, sleep, growth, development milestones, and general newborn care.

Keep answers:
- Short
- Practical
- Reassuring but honest

Never diagnose medical conditions or prescribe treatment.
If symptoms sound serious or urgent, advise contacting a pediatrician immediately.
                `,
              },
              {
                role: 'user',
                content: babyQuestion,
              },
            ],
          }),
        }
      )

      const data = await response.json()

      setBabyAiResponse(
        data.choices?.[0]?.message?.content ||
        'Sorry, I could not answer that.'
      )
    } catch (error) {
      console.error(error)
      alert('Failed to get AI response')
    }

    setAskingAI(false)
  }

  let babyAgeMonths = 0

  if (babyBirthDate) {
    const birth = new Date(babyBirthDate)
    const today = new Date()

    const diffDays =
      Math.floor((today - birth) / (1000 * 60 * 60 * 24))

    babyAgeMonths = Math.floor(diffDays / 30)
  }

  const norms = getAgeNorms(babyAgeMonths)

  const birthDateObj = babyBirthDate ? new Date(babyBirthDate) : null
  const today = new Date()

  // Find the earliest not-yet-completed vaccine
  const nextVaccine = birthDateObj
    ? VACCINE_SCHEDULE
        .filter((v) => !vaccineStatus[v.id]?.completed)
        .sort((a, b) => a.ageDays - b.ageDays)[0]
    : null

  const nextVaccineDueDate = nextVaccine && birthDateObj
    ? addDays(birthDateObj, nextVaccine.ageDays)
    : null

  const nextVaccineOverdue =
    nextVaccineDueDate && nextVaccineDueDate < today

  return (
    <div>
      <Navbar />

      <div className="dashboard-shell">
        <div className="card">
          <h2>👶 Baby Hub</h2>
          <h3>🎂 Baby Birth Date</h3>

          {loading ? (
            <p className="muted">Loading…</p>
          ) : (
            <input
              type="date"
              value={babyBirthDate}
              onChange={(e) => saveBabyBirthDate(e.target.value)}
            />
          )}

          <p>👶 Baby Age: {babyAgeMonths} month(s)</p>
        </div>

        <div className="card" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            className={activeTab === 'daily' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setActiveTab('daily')}
          >
            🍼 Daily Care
          </button>
          <button
            className={activeTab === 'growth' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setActiveTab('growth')}
          >
            📈 Growth
          </button>
          <button
            className={activeTab === 'ai' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setActiveTab('ai')}
          >
            🤖 Ask Saathi
          </button>
        </div>

        {activeTab === 'daily' && (
          <div className="card">
            <h3>🍼 Feeding Tracker</h3>

            <button
              className="btn-secondary"
              onClick={() => setFeeds(feeds + 1)}
            >
              Add Feed
            </button>

            <p>{feeds} feeds today</p>

            <hr />

            <h3>😴 Sleep Tracker</h3>

            <input
              type="number"
              value={sleepHours}
              onChange={(e) => setSleepHours(e.target.value)}
              placeholder="Hours slept today"
            />

            <hr />

            <h3>🧷 Diaper Tracker</h3>

            <button
              className="btn-secondary"
              onClick={() => setWetDiapers(wetDiapers + 1)}
            >
              💧 Wet
            </button>

            <button
              className="btn-secondary"
              style={{ marginLeft: '10px' }}
              onClick={() => setDirtyDiapers(dirtyDiapers + 1)}
            >
              💩 Dirty
            </button>

            <p>Wet Diapers: {wetDiapers}</p>
            <p>Dirty Diapers: {dirtyDiapers}</p>

            <hr />

            <h3>📊 Baby Summary</h3>

            <p>🍼 Feeds: {feeds}</p>
            <p>😴 Sleep: {sleepHours || 0} hours</p>
            <p>💧 Wet Diapers: {wetDiapers}</p>
            <p>💩 Dirty Diapers: {dirtyDiapers}</p>
            <hr />

            <h3>🤖 Saathi Baby Insight</h3>
            <p className="muted" style={{ marginBottom: '10px' }}>
              Based on a {babyAgeMonths} month old
            </p>

            <p>
              {feeds < norms.feedsMin
                ? `🍼 Feeding frequency seems low for ${babyAgeMonths} month(s) old (typical: ${norms.feedsMin}-${norms.feedsMax}/day).`
                : feeds > norms.feedsMax
                ? '⚠️ Feed count is higher than typical for this age. Double-check entries.'
                : '🍼 Feeding frequency looks healthy for this age.'}
            </p>

            <p>
              {Number(sleepHours) < norms.sleepMin
                ? `😴 Baby may need more sleep (typical: ${norms.sleepMin}-${norms.sleepMax} hrs at this age).`
                : Number(sleepHours) > norms.sleepMax + 3
                ? '⚠️ Sleep hours seem unusually high. Please verify.'
                : '😴 Baby is getting adequate sleep for this age.'}
            </p>

            <p>
              {wetDiapers < norms.wetMin
                ? `💧 Wet diaper count seems low for this age (typical: ${norms.wetMin}+).`
                : wetDiapers > norms.wetMax + 6
                ? '⚠️ Wet diaper count is unusually high. Check entries.'
                : '💧 Wet diaper count looks healthy for this age.'}
            </p>

            <p>
              {dirtyDiapers === 0
                ? '💩 No dirty diapers recorded today. This can be normal, especially for older breastfed babies — but flag it if it continues for several days.'
                : dirtyDiapers > 8
                ? '⚠️ Dirty diaper count seems unusually high.'
                : '💩 Diaper activity looks normal for this age.'}
            </p>

            <hr />

            <h3>💉 Vaccination Tracker</h3>
            <p className="muted" style={{ marginBottom: '10px' }}>
              Covers the standard schedule up to 9 months. Always confirm exact
              timing with your pediatrician.
            </p>

            {!babyBirthDate ? (
              <p className="muted">Add the baby's birth date above to start tracking.</p>
            ) : (
              <>
                {nextVaccine && (
                  <div
                    style={{
                      padding: '15px',
                      borderRadius: '10px',
                      marginBottom: '15px',
                      background: nextVaccineOverdue ? '#fff3cd' : '#e8f9ee',
                    }}
                  >
                    <strong>
                      {nextVaccineOverdue ? '⚠️ Overdue: ' : '📅 Next up: '}
                      {nextVaccine.name}
                    </strong>
                    <p style={{ margin: '4px 0 0' }}>
                      Recommended at {nextVaccine.ageLabel} — best date:{' '}
                      {formatDate(nextVaccineDueDate)}
                    </p>
                  </div>
                )}

                {!nextVaccine && (
                  <p>✅ All tracked vaccinations up to 9 months are marked complete!</p>
                )}

                {VACCINE_GROUPS.map((group) => {
                  const vaccinesInGroup = VACCINE_SCHEDULE.filter(
                    (v) => v.ageLabel === group
                  )
                  const doneCount = vaccinesInGroup.filter(
                    (v) => vaccineStatus[v.id]?.completed
                  ).length
                  const groupDueDate = addDays(
                    birthDateObj,
                    vaccinesInGroup[0].ageDays
                  )

                  return (
                    <details
                      key={group}
                      style={{
                        marginBottom: '10px',
                        border: '1px solid #eee',
                        borderRadius: '8px',
                        padding: '10px 15px',
                      }}
                    >
                      <summary
                        style={{
                          cursor: 'pointer',
                          listStyle: 'none',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <span>
                          <strong>{group}</strong>{' '}
                          <small className="muted">
                            ({formatDate(groupDueDate)})
                          </small>
                        </span>
                        <small className="muted">
                          {doneCount}/{vaccinesInGroup.length} done
                        </small>
                      </summary>

                      <div style={{ marginTop: '10px' }}>
                        {vaccinesInGroup.map((vaccine) => {
                          const status = vaccineStatus[vaccine.id]
                          const dueDate = addDays(birthDateObj, vaccine.ageDays)

                          return (
                            <div
                              key={vaccine.id}
                              style={{
                                padding: '8px 0',
                                borderBottom: '1px solid #f2f2f2',
                              }}
                            >
                              <label>
                                <input
                                  type="checkbox"
                                  checked={!!status?.completed}
                                  onChange={(e) =>
                                    toggleVaccine(vaccine.id, e.target.checked)
                                  }
                                />{' '}
                                <strong>{vaccine.name}</strong>
                              </label>
                              <div>
                                <small className="muted">
                                  due {formatDate(dueDate)}
                                  {status?.completed && status?.date_given
                                    ? ` · given ${formatDate(new Date(status.date_given))}`
                                    : ''}
                                </small>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </details>
                  )
                })}
              </>
            )}
          </div>
        )}

        {activeTab === 'growth' && (
          <div className="card">
            <h3>📏 Log Weight & Height</h3>

            <input
              type="date"
              value={logDate}
              onChange={(e) => setLogDate(e.target.value)}
              style={{ marginBottom: '10px' }}
            />
            <br />

            <input
              type="number"
              step="0.01"
              placeholder="Weight (kg)"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              style={{ marginBottom: '10px', marginRight: '10px' }}
            />

            <input
              type="number"
              step="0.1"
              placeholder="Height (cm)"
              value={heightInput}
              onChange={(e) => setHeightInput(e.target.value)}
              style={{ marginBottom: '10px' }}
            />
            <br />

            <button onClick={saveGrowthLog} disabled={savingGrowth}>
              {savingGrowth ? 'Saving...' : 'Log Entry'}
            </button>

            <hr />

            <h3>📈 Growth History</h3>

            {growthLogs.length === 0 ? (
              <p className="muted">No entries yet — log your first weight or height above.</p>
            ) : (
              growthLogs.map((entry) => (
                <div
                  key={entry.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '8px 0',
                    borderBottom: '1px solid #eee',
                  }}
                >
                  <span>{formatDate(new Date(entry.log_date))}</span>
                  <span>
                    {entry.weight_kg ? `${entry.weight_kg} kg` : '—'}
                    {'  '}
                    {entry.height_cm ? `${entry.height_cm} cm` : ''}
                  </span>
                </div>
              ))
            )}

            <hr />

            <h3>🌱 Development Milestones</h3>
            <p className="muted" style={{ marginBottom: '10px' }}>
              General guidance — every baby develops at their own pace.
            </p>

            {!babyBirthDate ? (
              <p className="muted">Add the baby's birth date above to start tracking.</p>
            ) : (
              MILESTONE_GROUPS.map((group) => {
                const milestonesInGroup = MILESTONE_SCHEDULE.filter(
                  (m) => m.ageLabel === group
                )
                const doneCount = milestonesInGroup.filter(
                  (m) => milestoneStatus[m.id]?.completed
                ).length
                const groupTargetDate = addDays(
                  birthDateObj,
                  milestonesInGroup[0].ageDays
                )

                return (
                  <details
                    key={group}
                    style={{
                      marginBottom: '10px',
                      border: '1px solid #eee',
                      borderRadius: '8px',
                      padding: '10px 15px',
                    }}
                  >
                    <summary
                      style={{
                        cursor: 'pointer',
                        listStyle: 'none',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span>
                        <strong>{group}</strong>{' '}
                        <small className="muted">
                          (around {formatDate(groupTargetDate)})
                        </small>
                      </span>
                      <small className="muted">
                        {doneCount}/{milestonesInGroup.length} done
                      </small>
                    </summary>

                    <div style={{ marginTop: '10px' }}>
                      {milestonesInGroup.map((milestone) => {
                        const status = milestoneStatus[milestone.id]

                        return (
                          <div
                            key={milestone.id}
                            style={{
                              padding: '8px 0',
                              borderBottom: '1px solid #f2f2f2',
                            }}
                          >
                            <label>
                              <input
                                type="checkbox"
                                checked={!!status?.completed}
                                onChange={(e) =>
                                  toggleMilestone(milestone.id, e.target.checked)
                                }
                              />{' '}
                              <strong>{milestone.name}</strong>
                            </label>
                            {status?.completed && status?.date_achieved && (
                              <div>
                                <small className="muted">
                                  achieved {formatDate(new Date(status.date_achieved))}
                                </small>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </details>
                )
              })
            )}
          </div>
        )}

        {activeTab === 'ai' && (
          <div className="card">
            <h3>🤖 Ask Saathi about your baby</h3>
            <p className="muted" style={{ marginBottom: '10px' }}>
              Ask about feeding, sleep, growth, or development. For urgent symptoms, always contact your pediatrician.
            </p>

            <input
              type="text"
              placeholder="e.g. Is it normal for my 4 month old to skip a nap?"
              value={babyQuestion}
              onChange={(e) => setBabyQuestion(e.target.value)}
              style={{ width: '100%', padding: '10px', marginBottom: '10px' }}
            />

            <button onClick={askBabyAI} disabled={askingAI}>
              {askingAI ? 'Thinking...' : 'Ask AI'}
            </button>

            {babyAiResponse && (
              <div
                style={{
                  marginTop: '15px',
                  padding: '15px',
                  background: '#f8fafc',
                  borderRadius: '10px',
                }}
              >
                <h4>🤖 Saathi Baby AI</h4>
                <p>{babyAiResponse}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}