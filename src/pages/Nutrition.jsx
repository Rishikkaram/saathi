import { useState } from 'react'
import Navbar from '../components/Navbar'

function Nutrition() {
  const [mealName, setMealName] = useState('')
  const [nutritionResult, setNutritionResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [foodImage, setFoodImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [detectedFood, setDetectedFood] = useState('')
  


 async function analyzeMeal() {
  if (!mealName) {
    alert('Enter a meal')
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
You are a pregnancy nutrition expert.

Return ONLY valid JSON.

{
  "calories": 0,
  "protein": 0,
  "carbs": 0,
  "fat": 0,
  "iron": 0,
  "calcium": 0,

  "nutritionScore": 0,

  "strongestNutrient": "",
  "title": "",
  "insight": ""
}

Return ONLY JSON.

nutritionScore should be between 0 and 100.

For pregnancy:

Leafy greens, fruits, vegetables, lentils, milk, eggs,
nuts, whole grains and iron-rich foods should score high.

Foods rich in folate, iron, calcium, fiber,
protein and vitamins should receive higher scores.

Junk foods, sugary foods and heavily processed foods
should score lower.

Return realistic scores.
`,
            },
            {
              role: 'user',
              content: mealName,
            },
          ],
        }),
      }
    )

   const data = await response.json()

console.log('OPENROUTER RESPONSE:', data)



    const answer =
  data.choices?.[0]?.message?.content

const parsed = JSON.parse(answer)


setNutritionResult(parsed)
console.log('PARSED RESULT:', parsed)
  } catch (error) {
    console.error(error)
    alert('Failed to analyze meal')
  }

  setLoading(false)
}

function calculateScore() {
  if (!nutritionResult) return 0

  let score = 30

  // Protein (max 20)
  score += Math.min(nutritionResult.protein, 20)

  // Iron (max 15)
  score += Math.min(nutritionResult.iron * 3, 15)

  // Calcium (max 15)
  score += Math.min(nutritionResult.calcium / 20, 15)

  // Calories (max 10)
  if (
    nutritionResult.calories >= 150 &&
    nutritionResult.calories <= 700
  ) {
    score += 10
  }

  return Math.round(Math.min(score, 100))
}
async function scanFoodImage() {
  if (!foodImage) {
    alert('Upload a food image first')
    return
  }

  try {
    const reader = new FileReader()

    reader.onloadend = async () => {
      const base64 = reader.result.split(',')[1]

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
                    text: 'Identify the food in this image. Return only the food name. Example: Paneer Butter Masala',
                  },
                  {
                    inline_data: {
                      mime_type: foodImage.type,
                      data: base64,
                    },
                  },
                ],
              },
            ],
          }),
        }
      )

      const data = await response.json()
      console.log('OPENROUTER RESPONSE:', data)

      console.log(JSON.stringify(data, null, 2))

const food =
  data.candidates?.[0]?.content?.parts?.[0]?.text?.trim()

if (!food) {
  alert('Could not identify food')
  return
}

      setDetectedFood(food)
      setMealName(food)
    }

    reader.readAsDataURL(foodImage)
  } catch (error) {
    console.error(error)
    alert('Failed to identify food')
  }
}


const score = nutritionResult?.nutritionScore || 0
async function testHF() {
  if (!foodImage) {
    alert('Upload an image first')
    return
  }

  try {
    const reader = new FileReader()

    reader.onloadend = async () => {
      const base64 = reader.result.split(',')[1]

      const response = await fetch(
        'https://router.huggingface.co/hf-inference/models/google/vit-base-patch16-224',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_HF_TOKEN}`,
            'Content-Type': foodImage.type,
          },
          body: Uint8Array.from(atob(base64), c => c.charCodeAt(0)),
        }
      )

      const data = await response.json()

      console.log(data)

      if (!Array.isArray(data)) {
        alert('Model returned an error')
        return
      }

      alert(
  `${data[0].label} (${Math.round(data[0].score * 100)}%)`
)

setDetectedFood(data[0].label)
setMealName(data[0].label)

setTimeout(() => {
  analyzeMeal()
}, 500)
    }

    reader.readAsDataURL(foodImage)
  } catch (error) {
    console.error(error)
  }
}
  return (
    <div>
      <Navbar />

      <div className="dashboard-shell">
        <div className="card">
          <h2>🥗 Nutrition Tracker</h2>
  <button onClick={testHF}>
  🤖 Scan Food
</button>

          <input
           
            type="text"
            placeholder="Enter meal name (e.g. Idli Sambar)"
            value={mealName}
            onChange={(e) => setMealName(e.target.value)}
            style={{
              width: '100%',
              padding: '10px',
              marginTop: '10px',
              marginBottom: '10px',
            }}
          />
          <button onClick={analyzeMeal}>
  {loading ? 'Analyzing...' : 'Analyze Meal'}
</button>
<hr style={{ margin: '20px 0' }} />

<h3>📸 Upload Food Image</h3>

<input
  type="file"
  accept="image/*"
  onChange={(e) => {
    const file = e.target.files[0]

    if (file) {
      setFoodImage(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }}
/>

{imagePreview && (
  <div style={{ marginTop: '15px' }}>
    <img
      src={imagePreview}
      alt="Food Preview"
      style={{
        width: '250px',
        borderRadius: '10px',
      }}
    />
  </div>
)}
{detectedFood && (
  <div className="card">
    <h3>🍽️ Detected Food</h3>
    <p>{detectedFood}</p>
  </div>
)}



          
        </div>

{nutritionResult && (
  <div className="card">
    <h2>👶 Baby Growth Score</h2>

    <h1
  style={{
    fontSize: '3rem',
    margin: '0',
  }}
>
  {score}/100
</h1>
<h3>
  {score <= 40
    ? '🌱 Needs Improvement'
    : score <= 75
    ? '🌿 Growing Well'
    : '🌳 Thriving'}
</h3>

<div
  style={{
    width: '100%',
    height: '20px',
    backgroundColor: '#e5e7eb',
    borderRadius: '10px',
    overflow: 'hidden',
    marginTop: '10px',
    marginBottom: '20px',
  }}
>
  <div
    style={{
      width: `${score}%`,
      height: '100%',
      backgroundColor:
        score <= 40
          ? '#ef4444'
          : score <= 75
          ? '#f59e0b'
          : '#22c55e',
      transition: '0.5s ease',
    }}
  />
</div>

    <h3>{nutritionResult.title}</h3>

    <hr />

    <p>🔥 Calories: {nutritionResult.calories} kcal</p>
    <p>💪 Protein: {nutritionResult.protein} g</p>
    <p>🍚 Carbs: {nutritionResult.carbs} g</p>
    <p>🥑 Fat: {nutritionResult.fat} g</p>
    <p>🩸 Iron: {nutritionResult.iron} mg</p>
    <p>🦴 Calcium: {nutritionResult.calcium} mg</p>

    <hr />

    <h3>🏆 Strongest Nutrient</h3>
    <p>{nutritionResult.strongestNutrient}</p>

    <h3>🤖 Saathi Insight</h3>
    <p>{nutritionResult.insight}</p>
  </div>
)}
      </div>
    </div>
  )
}

export default Nutrition