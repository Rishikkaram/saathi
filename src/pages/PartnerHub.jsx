import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import { useAuth } from '../lib/AuthContext'
import { supabase } from '../lib/supabaseClient'

export default function PartnerHub() {
  const partnerTips = [
    'Attend doctor appointments whenever possible.',
    'Help with household chores.',
    'Encourage hydration throughout the day.',
    'Take short walks together.',
    'Keep healthy snacks available.',
  ]

  const [tip, setTip] = useState('')
  const [showChecklist, setShowChecklist] = useState(false)
  const [appointments, setAppointments] = useState([])
  const [appointmentTitle, setAppointmentTitle] = useState('')
const [appointmentDate, setAppointmentDate] = useState('')
const [appointmentNotes, setAppointmentNotes] = useState('')
const [question, setQuestion] = useState('')
const [aiResponse, setAiResponse] = useState('')
const [loading, setLoading] = useState(false)
const { user } = useAuth()

  

  function getRandomTip() {
    const random =
      partnerTips[Math.floor(Math.random() * partnerTips.length)]

    setTip(random)
  }
  useEffect(() => {
  if (user) {
    loadAppointments()
    async function saveAppointment() {
  if (!appointmentTitle || !appointmentDate) {
    alert('Please enter appointment title and date')
    return
  }

  const { error } = await supabase
    .from('appointments')
    .insert([
      {
        user_id: user.id,
        title: appointmentTitle,
        appointment_date: appointmentDate,
        notes: appointmentNotes,
      },
    ])

  if (error) {
    alert(error.message)
    return
  }

  loadAppointments()

  setAppointmentTitle('')
  setAppointmentDate('')
  setAppointmentNotes('')

  alert('Appointment saved!')
}
  }
}, [user])

async function loadAppointments() {
  const { data } = await supabase
    .from('appointments')
    .select('*')
    .eq('user_id', user.id)
    .order('appointment_date', { ascending: true })

  setAppointments(data || [])
}
async function saveAppointment() {
  if (!appointmentTitle || !appointmentDate) {
    alert('Please enter appointment title and date')
    return
  }

  const { error } = await supabase
    .from('appointments')
    .insert([
      {
        user_id: user.id,
        title: appointmentTitle,
        appointment_date: appointmentDate,
        notes: appointmentNotes,
      },
    ])

  if (error) {
    alert(error.message)
    return
  }

  loadAppointments()

  setAppointmentTitle('')
  setAppointmentDate('')
  setAppointmentNotes('')

  alert('Appointment saved!')
}
async function askPartnerAI() {
  if (!question) {
    alert('Ask a question first')
    return
  }

  setLoading(true)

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
You are Saathi Partner AI.

You help partners support pregnant women.

Give practical, supportive, pregnancy-safe advice.

Keep answers:
- Short
- Helpful
- Encouraging
- Easy to understand

Address the partner directly.
`,
            },
            {
              role: 'user',
              content: question,
            },
          ],
        }),
      }
    )

    const data = await response.json()

    const answer =
      data.choices?.[0]?.message?.content

    setAiResponse(answer)
  } catch (error) {
    console.error(error)
    alert('Failed to get AI response')
  }

  setLoading(false)
}

  return (
    <div>
      <Navbar />

      <div className="dashboard-shell">
        <div className="card">
          <h2>❤️ Partner Hub</h2>
          <hr style={{ margin: '20px 0' }} />

<h3>🤖 Partner AI Coach</h3>

<input
  type="text"
  placeholder="Ask anything..."
  value={question}
  onChange={(e) => setQuestion(e.target.value)}
  style={{
    width: '100%',
    padding: '10px',
    marginTop: '10px',
  }}
/>

<button
  style={{ marginTop: '10px' }}
  onClick={askPartnerAI}
>
  {loading ? 'Thinking...' : 'Ask AI'}
</button>

{aiResponse && (
  <div
    style={{
      marginTop: '15px',
      padding: '15px',
      background: '#f8fafc',
      borderRadius: '10px',
    }}
  >
    <h4>🤖 Saathi Partner Coach</h4>
    <p>{aiResponse}</p>
  </div>
)}

          <button onClick={getRandomTip}>
            💡 Give Me A Tip
          </button>
          <button
  style={{ marginLeft: '10px' }}
  onClick={() => setShowChecklist(!showChecklist)}
>
  🎒 Hospital Bag Checklist
</button>

          {tip && (
            <div style={{ marginTop: '15px' }}>
              <h3>Partner Tip</h3>
              <p>{tip}</p>
            </div>
          )}
          <div style={{ marginTop: '20px' }}>
            <div style={{ marginTop: '20px' }}>
  <h3>➕ Add Appointment</h3>

  <input
    type="text"
    placeholder="Appointment Title"
    value={appointmentTitle}
    onChange={(e) => setAppointmentTitle(e.target.value)}
  />

  <br /><br />

  <input
    type="date"
    value={appointmentDate}
    onChange={(e) => setAppointmentDate(e.target.value)}
  />

  <br /><br />

  <textarea
    placeholder="Notes"
    value={appointmentNotes}
    onChange={(e) => setAppointmentNotes(e.target.value)}
  />

  <br /><br />

  <button onClick={saveAppointment}>
    Save Appointment
  </button>
</div>
  <h3>📅 Shared Appointments</h3>

  {appointments.length === 0 ? (
    <p>No appointments added yet.</p>
  ) : (
    appointments.map((appt) => (
      <div
        key={appt.id}
        style={{
          borderTop: '1px solid #eee',
          paddingTop: '10px',
          marginTop: '10px',
        }}
      >
        <strong>{appt.title}</strong>
        <br />
        <small>{appt.appointment_date}</small>

        {appt.notes && (
          <>
            <br />
            <small>{appt.notes}</small>
          </>
        )}
      </div>
    ))
  )}
</div>
          {showChecklist && (
  <div style={{ marginTop: '20px' }}>
    <h3>🎒 Hospital Bag Checklist</h3>

    <h4>🤰 For Mom</h4>
    <label><input type="checkbox" /> ID / Documents</label><br />
    <label><input type="checkbox" /> Comfortable Clothes</label><br />
    <label><input type="checkbox" /> Phone Charger</label><br />

    <h4>👶 For Baby</h4>
    <label><input type="checkbox" /> Diapers</label><br />
    <label><input type="checkbox" /> Baby Clothes</label><br />
    <label><input type="checkbox" /> Blanket</label><br />

    <h4>❤️ For Partner</h4>
    <label><input type="checkbox" /> Snacks</label><br />
    <label><input type="checkbox" /> Charger</label><br />
  </div>
)}
        </div>
      </div>
    </div>
  )
}