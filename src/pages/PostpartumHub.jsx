import { useState } from 'react'
import Navbar from '../components/Navbar'

export default function PostpartumHub() {
  const [water, setWater] = useState(0)
  const [sleep, setSleep] = useState('')
  const [mood, setMood] = useState('')
  const [notes, setNotes] = useState('')
  const [question, setQuestion] = useState('')
const [aiResponse, setAiResponse] = useState('')
const [loadingAI, setLoadingAI] = useState(false)
const [warningMessage, setWarningMessage] = useState('')
  
  function getInsight() {
  const sleepHours = Number(sleep)

  let insight = ''

  // Water
  if (water < 6) {
    insight +=
      '💧 Try drinking more water today. Postpartum recovery and breastfeeding increase hydration needs.\n\n'
  } else {
    insight +=
      '💧 Great job staying hydrated today.\n\n'
  }

  // Sleep
  if (sleepHours < 5) {
    insight +=
      '😴 Your sleep is quite low. Try resting whenever the baby sleeps.\n\n'
  } else if (sleepHours < 7) {
    insight +=
      '😴 You are getting some rest, but a little more sleep would support recovery.\n\n'
  } else {
    insight +=
      '😴 Excellent sleep for postpartum recovery.\n\n'
  }

  // Mood
  if (mood === '😭 Overwhelmed') {
    insight +=
      '❤️ You seem overwhelmed today. Reach out to your partner, family, or healthcare provider if these feelings persist.'
  } else if (mood === '😔 Low') {
    insight +=
      '❤️ Be gentle with yourself today. Recovery takes time.'
  } else {
    insight +=
      '❤️ Your mood looks positive today. Keep taking care of yourself.'
  }

  return insight
}
async function askPostpartumAI() {
  if (!question) {
    alert('Please enter a question')
    return
  }

  setLoadingAI(true)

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
You are Saathi Postpartum Support AI.

Help mothers after childbirth.

Topics include:
- Recovery
- Breastfeeding
- Sleep
- Hydration
- Emotional wellbeing
- Newborn care

Keep answers supportive, practical and concise.

If symptoms sound serious, advise the user to contact a healthcare professional.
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

    setAiResponse(
      data.choices?.[0]?.message?.content ||
      'Sorry, I could not answer that.'
    )
  } catch (error) {
    console.error(error)
    alert('Failed to get AI response')
  }

  setLoadingAI(false)
}
function checkWarningSign(symptom) {
  const seriousSymptoms = [
    'Heavy Bleeding',
    'Fever',
    'Chest Pain',
    'Difficulty Breathing',
    'Severe Headache',
  ]

  if (seriousSymptoms.includes(symptom)) {
    setWarningMessage(
      '🚨 This symptom may require urgent medical attention. Please contact your healthcare provider immediately.'
    )
  } else {
    setWarningMessage(
      '✅ This symptom is usually not considered an emergency, but monitor it and consult your doctor if it worsens.'
    )
  }
}

  return (
    <div>
      <Navbar />

      <div className="dashboard-shell">
        <div className="card">
          <h2>🌸 Postpartum Hub</h2>

          <h3>💧 Water Intake</h3>

          <button
            onClick={() => setWater(water + 1)}
            className="btn-secondary"
          >
            Add Glass
          </button>

          <p style={{ marginTop: '10px' }}>
            {water} glasses today
          </p>

          <hr />

          <h3>😴 Sleep Hours</h3>

          <input
            type="number"
            value={sleep}
            onChange={(e) => setSleep(e.target.value)}
            placeholder="Hours slept"
          />

          <hr />

          <h3>😊 Mood Check-In</h3>

          <select
            value={mood}
            onChange={(e) => setMood(e.target.value)}
          >
            <option value="">Select Mood</option>
            <option>😁 Great</option>
            <option>🙂 Good</option>
            <option>😐 Okay</option>
            <option>😔 Low</option>
            <option>😭 Overwhelmed</option>
          </select>

          <hr />

          <h3>📝 Recovery Notes</h3>

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="How are you feeling today?"
            rows="4"
            style={{ width: '100%' }}
          />

          <hr />
         



          <h3>📊 Today's Summary</h3>
          <p>💧 Water: {water} glasses</p>
<p>😴 Sleep: {sleep} hours</p>
<p>😊 Mood: {mood || 'Not selected'}</p>
          <hr />

<h3>🤖 Saathi Insight</h3>
<p>
  {water >= 8
    ? '✅ Great hydration today!'
    : '💧 Try drinking more water.'}
</p>

<p>
  {sleep >= 7
    ? '😴 Your sleep looks adequate.'
    : '⚠️ Try to get more rest if possible.'}
</p>

<p>
  {mood === '😁 Great' || mood === '🙂 Good'
    ? '😊 Your mood looks positive today.'
    : mood
    ? '❤️ Be gentle with yourself and seek support if needed.'
    : 'Select a mood to receive insight.'}
</p>
<hr />
<h3>🚨 Postpartum Warning Signs Checker</h3>

<h3>🤖 Ask Postpartum AI</h3>
<hr />



<p>Select a symptom:</p>

<button
  onClick={() => checkWarningSign('Heavy Bleeding')}
>
  🩸 Heavy Bleeding
</button>

<button
  style={{ marginLeft: '10px' }}
  onClick={() => checkWarningSign('Fever')}
>
  🤒 Fever
</button>

<button
  style={{ marginLeft: '10px' }}
  onClick={() => checkWarningSign('Chest Pain')}
>
  ❤️ Chest Pain
</button>

<br /><br />

<button
  onClick={() => checkWarningSign('Difficulty Breathing')}
>
  😮 Difficulty Breathing
</button>

<button
  style={{ marginLeft: '10px' }}
  onClick={() => checkWarningSign('Severe Headache')}
>
  🤕 Severe Headache
</button>

<button
  style={{ marginLeft: '10px' }}
  onClick={() => checkWarningSign('Mild Fatigue')}
>
  😴 Mild Fatigue
</button>

{warningMessage && (
  <div
    style={{
      marginTop: '15px',
      padding: '15px',
      background: '#fff3cd',
      borderRadius: '10px',
    }}
  >
    <p>{warningMessage}</p>
  </div>
)}

<input
  type="text"
  value={question}
  onChange={(e) => setQuestion(e.target.value)}
  placeholder="Ask about recovery, breastfeeding, sleep..."
  style={{
    width: '100%',
    padding: '10px',
    marginBottom: '10px',
  }}
/>

<button onClick={askPostpartumAI}>
  {loadingAI ? 'Thinking...' : 'Ask AI'}
</button>

{aiResponse && (
  <div
    style={{
      marginTop: '15px',
      padding: '15px',
      background: '#f8f8f8',
      borderRadius: '10px',
    }}
  >
    <p>{aiResponse}</p>
  </div>
)}


        </div>
      </div>
    </div>
  )
}