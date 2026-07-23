import { useState } from 'react'

export default function AIChat() {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(false)

  async function askAI() {
    if (!question) return

    setLoading(true)

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${import.meta.env.VITE_GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text:
                      'You are a helpful pregnancy assistant. Answer safely and clearly. Question: ' +
                      question,
                  },
                ],
              },
            ],
          }),
        }
      )

      const data = await response.json()
      console.log(data)

      setAnswer(
        data.candidates?.[0]?.content?.parts?.[0]?.text ||
          'No response received.'
      )
    } catch (err) {
      setAnswer('Something went wrong.')
    }

    setLoading(false)
  }

  return (
    <div className="card">
      <p className="eyebrow">AI Pregnancy Assistant</p>

      <textarea
        placeholder="Ask a pregnancy question..."
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        style={{
          width: '100%',
          padding: '10px',
          minHeight: '100px',
          marginBottom: '10px',
        }}
      />

      <button onClick={askAI}>
        {loading ? 'Thinking...' : 'Ask AI'}
      </button>

      {answer && (
        <div style={{ marginTop: '20px' }}>
          <strong>Answer:</strong>
          <p>{answer}</p>
        </div>
      )}
    </div>
  )
}