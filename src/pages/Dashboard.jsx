import AIChat from '../components/AIChat'
import BabyTimeline from '../components/BabyTimeline'
import LaborTools from '../components/LaborTools'
import { useEffect, useState } from 'react'
import { useAuth } from '../lib/AuthContext'
import { supabase } from '../lib/supabaseClient'
import Navbar from '../components/Navbar'
import WeekRing from '../components/WeekRing'




function weeksSinceConception(dueDate) {
  if (!dueDate) return null
  const due = new Date(dueDate)
  const today = new Date()
  const msPerWeek = 7 * 24 * 60 * 60 * 1000
  const totalPregnancyMs = 40 * msPerWeek
  const conceptionDate = new Date(due.getTime() - totalPregnancyMs)
  const elapsedWeeks = Math.floor((today - conceptionDate) / msPerWeek)
  return Math.max(0, Math.min(40, elapsedWeeks))
}

export default function Dashboard() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedSymptom, setSelectedSymptom] = useState('')
  const [saving, setSaving] = useState(false)
  const [symptoms, setSymptoms] = useState([])
  const [appointmentTitle, setAppointmentTitle] = useState('')
  const [appointmentDate, setAppointmentDate] = useState('')
  const [appointmentNotes, setAppointmentNotes] = useState('')

  const [appointments, setAppointments] = useState([])
  
  const [question, setQuestion] = useState('')
  const [aiResponse, setAiResponse] = useState('')
  const [bloodGroup, setBloodGroup] = useState('')
  const [doctorName, setDoctorName] = useState('')
  const [doctorPhone, setDoctorPhone] = useState('')
  const [hospitalName, setHospitalName] = useState('')
  const [emergencyContact, setEmergencyContact] = useState('')
  const [allergies, setAllergies] = useState('')
  const [medications, setMedications] = useState('')
  const [babyArrived, setBabyArrived] = useState(false)
  const [birthDate, setBirthDate] = useState('')
  const [babyGender, setBabyGender] = useState('')
  const [babyBorn, setBabyBorn] = useState(false)

  useEffect(() => {
    async function loadProfile() {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
      console.log(data)

      if (data) {
        setBloodGroup(data.blood_group)
        setDoctorName(data.doctor_name)
      }

      setProfile(data)

      const { data: symptomData } = await supabase
        .from('symptoms')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      setSymptoms(symptomData || [])

      const { data: appointmentData } = await supabase
        .from('appointments')
        .select('*')
        .eq('user_id', user.id)
        .order('appointment_date', { ascending: true })

      setAppointments(appointmentData || [])
      const { data: babyData } = await supabase
        .from('baby_info')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle()

      if (babyData) {
        setBirthDate(babyData.baby_birth_date)
        setBabyGender(babyData.baby_gender || '')
        setBabyBorn(true)
      }

      const { data: emergencyData } = await supabase
        .from('emergency_info')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle()
      console.log('EMERGENCY DATA:', emergencyData)


      if (emergencyData) {
        setBloodGroup(emergencyData.blood_group || '')
        setDoctorName(emergencyData.doctor_name || '')
        setDoctorPhone(emergencyData.doctor_phone || '')
        setHospitalName(emergencyData.hospital_name || '')
        setEmergencyContact(emergencyData.emergency_contact || '')
        setAllergies(emergencyData.allergies || '')
        setMedications(emergencyData.medications || '')
      }

      setLoading(false)
    }

    if (user) loadProfile()
  }, [user])

  const week = weeksSinceConception(profile?.due_date)
  console.log('WEEK:', week)

  async function saveSymptom() {
    if (!selectedSymptom) {
      alert('Please select a symptom')
      return
    }

    setSaving(true)

    const { error } = await supabase
      .from('symptoms')
      .insert([
        {
          user_id: user.id,
          symptom_name: selectedSymptom,
        },
      ])

    setSaving(false)

    if (error) {
      alert(error.message)
    } else {
      alert('Symptom saved!')

      const { data: updatedSymptoms } = await supabase
        .from('symptoms')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      setSymptoms(updatedSymptoms || [])
      setSelectedSymptom('')
    }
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

    const { data: updatedAppointments } = await supabase
      .from('appointments')
      .select('*')
      .eq('user_id', user.id)
      .order('appointment_date', { ascending: true })

    setAppointments(updatedAppointments || [])

    setAppointmentTitle('')
    setAppointmentDate('')
    setAppointmentNotes('')

    alert('Appointment saved!')
  }

 async function saveEmergencyInfo() {
  const { data, error } = await supabase
    .from('emergency_info')
.upsert(
  [
    {
      user_id: user.id,
      blood_group: bloodGroup,
      doctor_name: doctorName,
      doctor_phone: doctorPhone,
      hospital_name: hospitalName,
      emergency_contact: emergencyContact,
      allergies,
      medications,
    },
  ],
  {
    onConflict: 'user_id',
  }
)
    .select()

  console.log('SAVE DATA:', data)
  console.log('SAVE ERROR:', error)

  if (error) {
    alert(error.message)
  } else {
    alert('Emergency information saved!')
  }
}

  async function askAI() {
    if (!question) {
      alert('Please enter a question')
      return
    }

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
                content:
                  'You are Saathi AI, a pregnancy wellness assistant. Provide helpful guidance about pregnancy, nutrition, baby development, exercise, hydration, and maternal health. Be supportive and easy to understand. Never diagnose medical conditions or prescribe treatment. For emergencies, severe symptoms, or medical concerns, advise consulting a healthcare professional.',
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

      console.log('STATUS:', response.status)
      console.log('DATA:', data)

      const answer =
        data.choices?.[0]?.message?.content ||
        'No response received.'

      setAiResponse(answer)
    } catch (error) {
      console.error(error)
      alert('Failed to get AI response')
    }
  }

  async function saveBirthDate() {
    if (!birthDate) {
      alert('Please enter the birth date')
      return
    }

    if (!babyGender) {
      alert("Please select the baby's gender")
      return
    }

    const { error } = await supabase
      .from('baby_info')
      .upsert({
        user_id: user.id,
        baby_birth_date: birthDate,
        baby_gender: babyGender,
      })

    if (error) {
      console.error(error)
      alert('Failed to save birth date')
      return
    }

    setBabyBorn(true)
  }

  function getBabyAge() {
  if (!birthDate) return ''

  const birth = new Date(birthDate)
  const today = new Date()

  let months =
    (today.getFullYear() - birth.getFullYear()) * 12 +
    (today.getMonth() - birth.getMonth())

  let days = today.getDate() - birth.getDate()

  if (days < 0) {
    months--
    days += 30
  }

  if (months === 0) {
    return `${days} day(s) old`
  }

  return `${months} month(s) ${days} day(s)`
}

  return (
    <div>
      <Navbar />
      <div className="dashboard-shell">
        <div className="card" style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
          {loading ? (
            <p className="muted">Loading your dashboard…</p>
          ) : babyBorn ? (
            <div>
              <p className="eyebrow">Your Baby</p>
              <h2 style={{ fontSize: '1.4rem', marginTop: 6 }}>
                {babyGender === 'Boy' ? '👦' : babyGender === 'Girl' ? '👧' : '👶'} {getBabyAge()}
                {babyGender ? ` · ${babyGender}` : ''}
              </h2>
              <p className="muted" style={{ marginTop: 6 }}>
                Welcome to the world!
              </p>
            </div>
          ) : week !== null ? (
            <>
              <WeekRing week={week} />
              <div>
                <p className="eyebrow">Your progress</p>
                <h2 style={{ fontSize: '1.4rem', marginTop: 6 }}>
                  Week {week} — you're doing great
                </h2>
                <p className="muted" style={{ marginTop: 6 }}>
                  {40 - week > 0 ? `${40 - week} weeks to go.` : 'Any day now!'}
                </p>
              </div>
            </>
          ) : (
            <div>
              <p className="eyebrow">Getting started</p>
              <h2 style={{ fontSize: '1.4rem', marginTop: 6 }}>Add your due date</h2>

              <input
                type="date"
                value={profile?.due_date || ''}
                onChange={async (e) => {
                  const date = e.target.value

                  const { error } = await supabase
                    .from('profiles')
                    .upsert(
                      {
                        id: user.id,
                        due_date: date,
                      },
                      { onConflict: 'id' }
                    )

                  if (error) {
                    console.error(error)
                    alert('Failed to save due date: ' + error.message)
                    return
                  }

                  setProfile(prev => ({
                    ...prev,
                    due_date: date,
                  }))
                }}
                style={{
                  padding: '10px',
                  marginTop: '12px',
                  borderRadius: '8px',
                  border: '1px solid #ddd',
                }}
              />
            </div>
          )}
        </div>
             {week >= 40 && !babyBorn && (
          <div className="card">
            <h2>🎉 Congratulations!</h2>

            <p>
              You're at Week 40. Has your baby arrived?
            </p>

           <button
  onClick={() => {
    console.log('BUTTON CLICKED')
    setBabyArrived(true)
  }}
>
  👶 Yes, Baby is Here
</button>
{babyArrived && (
  <div style={{ marginTop: '15px' }}>
    <p>📅 Enter Baby Birth Date</p>

    <input
  type="date"
  value={birthDate}
  onChange={(e) => setBirthDate(e.target.value)}
/>

    <br /><br />

    <p>👶 Baby's Gender</p>

    <select
      value={babyGender}
      onChange={(e) => setBabyGender(e.target.value)}
      style={{ padding: '8px', borderRadius: '6px' }}
    >
      <option value="">Select gender</option>
      <option value="Boy">Boy</option>
      <option value="Girl">Girl</option>
    </select>

    <br /><br />

<button
  onClick={saveBirthDate}
>
  Save Birth Date
</button>
  </div>
)}
          </div>
        )}

        {!babyBorn && <LaborTools />}

        <div className="grid-2">
          {!babyBorn && <BabyTimeline week={week} />}

          <div className="card">
            <p className="eyebrow">Daily Check-in</p>

            <h3 style={{ marginBottom: '12px' }}>
              Symptom Tracker
            </h3>

            <select
              value={selectedSymptom}
              onChange={(e) => setSelectedSymptom(e.target.value)}
              style={{
                width: '100%',
                padding: '10px',
                marginBottom: '12px',
              }}
            >
              <option value="">Select symptom</option>
              <option value="Nausea">Nausea</option>
              <option value="Headache">Headache</option>
              <option value="Fatigue">Fatigue</option>
              <option value="Back Pain">Back Pain</option>
              <option value="Swelling">Swelling</option>
            </select>

            <button
              onClick={saveSymptom}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Symptom'}
            </button>
          </div>

          <div className="card">
            <p className="eyebrow">Recent Symptoms</p>

            {symptoms.length === 0 ? (
              <p className="muted">No symptoms logged yet.</p>
            ) : (
              symptoms.map((symptom) => (
                <div
                  key={symptom.id}
                  style={{
                    padding: '10px 0',
                    borderBottom: '1px solid #eee',
                  }}
                >
                  <strong>{symptom.symptom_name}</strong>
                  <br />
                  <small>
                    {new Date(symptom.created_at).toLocaleDateString()}
                  </small>
                </div>
              ))
            )}
          </div>

          <div className="card">
            <p className="eyebrow">🚨 Emergency Information</p>

            <input
              type="text"
              placeholder="Blood Group"
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              style={{ width: '100%', padding: '10px', marginBottom: '10px' }}
            />

            <input
              type="text"
              placeholder="Doctor Name"
              value={doctorName}
              onChange={(e) => setDoctorName(e.target.value)}
              style={{ width: '100%', padding: '10px', marginBottom: '10px' }}
            />

            <input
              type="text"
              placeholder="Doctor Phone"
              value={doctorPhone}
              onChange={(e) => setDoctorPhone(e.target.value)}
              style={{ width: '100%', padding: '10px', marginBottom: '10px' }}
            />

            <input
              type="text"
              placeholder="Hospital Name"
              value={hospitalName}
              onChange={(e) => setHospitalName(e.target.value)}
              style={{ width: '100%', padding: '10px', marginBottom: '10px' }}
            />

            <input
              type="text"
              placeholder="Emergency Contact"
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              style={{ width: '100%', padding: '10px', marginBottom: '10px' }}
            />

            <textarea
              placeholder="Allergies"
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
              style={{ width: '100%', padding: '10px', marginBottom: '10px' }}
            />

            <textarea
              placeholder="Current Medications"
              value={medications}
              onChange={(e) => setMedications(e.target.value)}
              style={{ width: '100%', padding: '10px', marginBottom: '10px' }}
            />

            <button onClick={saveEmergencyInfo}>
              Save Emergency Info
            </button>

            <div style={{ marginTop: '20px' }}>
              <h3>🚨 Emergency Profile</h3>

              <p><strong>Blood Group:</strong> {bloodGroup || 'Not provided'}</p>

              <p><strong>Doctor:</strong> {doctorName || 'Not provided'}</p>

              <p><strong>Doctor Phone:</strong> {doctorPhone || 'Not provided'}</p>
              <button
                onClick={() => window.location.href = `tel:${doctorPhone}`}
                style={{ marginRight: '10px' }}
              >
                📞 Call Doctor
              </button>

              <p><strong>Hospital:</strong> {hospitalName || 'Not provided'}</p>

              <p>
                <strong>Emergency Contact:</strong>{' '}
                {emergencyContact || 'Not provided'}
              </p>
              <button
                onClick={() => window.location.href = `tel:${emergencyContact}`}
              >
                🚨 SOS
              </button>

              <p><strong>Allergies:</strong> {allergies || 'None'}</p>

              <p><strong>Medications:</strong> {medications || 'None'}</p>
            </div>
          </div>

          <div className="card">
            <p className="eyebrow">AI Assistant</p>

            <input
              type="text"
              placeholder="Ask a pregnancy question..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              style={{
                width: '100%',
                padding: '10px',
                marginBottom: '10px',
              }}
            />

            <button onClick={askAI}>
              Ask AI
            </button>

            {aiResponse && (
              <div style={{ marginTop: '15px' }}>
                <strong>Answer:</strong>
                <p>{aiResponse}</p>
              </div>
            )}
          </div>

          <div className="card">
            <p className="eyebrow">Appointments</p>

            <input
              type="text"
              placeholder="Appointment title"
              value={appointmentTitle}
              onChange={(e) => setAppointmentTitle(e.target.value)}
              style={{ width: '100%', padding: '10px', marginBottom: '10px' }}
            />

            <input
              type="date"
              value={appointmentDate}
              onChange={(e) => setAppointmentDate(e.target.value)}
              style={{ width: '100%', padding: '10px', marginBottom: '10px' }}
            />

            <textarea
              placeholder="Notes"
              value={appointmentNotes}
              onChange={(e) => setAppointmentNotes(e.target.value)}
              style={{ width: '100%', padding: '10px', marginBottom: '10px' }}
            />

            <button onClick={saveAppointment}>
              Save Appointment
            </button>

            <div style={{ marginTop: '20px' }}>
              {appointments.map((appt) => (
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
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function FeatureCard({ eyebrow, title, body }) {
  return (
    <div className="card">
      <p className="eyebrow">{eyebrow}</p>
      <h3 style={{ fontSize: '1.1rem', margin: '8px 0 6px' }}>{title}</h3>
      <p className="muted">{body}</p>
    </div>
  )
}