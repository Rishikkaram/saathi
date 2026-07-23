import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import { useAuth } from '../lib/AuthContext'
import { supabase } from '../lib/supabaseClient'

const CATEGORIES = [
  { id: 'Pregnancy', label: 'Pregnancy', icon: '🤰', color: '#f3d9c4' },
  { id: 'Ultrasound', label: 'Ultrasound', icon: '🩻', color: '#d9e8f5' },
  { id: 'Milestone', label: 'Milestone', icon: '🌟', color: '#fdf0c4' },
  { id: 'Other', label: 'Other', icon: '📷', color: '#e3d9f5' },
]

const MILESTONE_TYPES = [
  'First Smile',
  'First Tooth',
  'First Steps',
  'First Words',
  'Other',
]

function getCategoryMeta(categoryId) {
  return CATEGORIES.find((c) => c.id === categoryId) || CATEGORIES[3]
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export default function Memories() {
  const { user } = useAuth()

  const [loading, setLoading] = useState(true)
  const [memories, setMemories] = useState([])
  const [babyBirthDate, setBabyBirthDate] = useState('')

  // Upload form state
  const [category, setCategory] = useState('Pregnancy')
  const [milestoneType, setMilestoneType] = useState('First Smile')
  const [customMilestone, setCustomMilestone] = useState('')
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  const [memoryDate, setMemoryDate] = useState(new Date().toISOString().slice(0, 10))
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    async function load() {
      if (!user) return

      const { data: babyData } = await supabase
        .from('baby_info')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle()

      if (babyData?.baby_birth_date) {
        setBabyBirthDate(babyData.baby_birth_date)
      }

      const { data: memoryData } = await supabase
        .from('memories')
        .select('*')
        .eq('user_id', user.id)
        .order('memory_date', { ascending: true })

      setMemories(memoryData || [])
      setLoading(false)
    }

    load()
  }, [user])

  async function handleUpload() {
    if (!file) {
      alert('Please choose a photo to upload')
      return
    }

    setUploading(true)

    const fileExt = file.name.split('.').pop()
    const filePath = `${user.id}/${Date.now()}.${fileExt}`

    const { error: uploadError } = await supabase.storage
      .from('memories')
      .upload(filePath, file)

    if (uploadError) {
      console.error(uploadError)
      alert('Failed to upload photo')
      setUploading(false)
      return
    }

    const { data: urlData } = supabase.storage
      .from('memories')
      .getPublicUrl(filePath)

    const resolvedMilestoneType =
      category === 'Milestone'
        ? milestoneType === 'Other'
          ? customMilestone
          : milestoneType
        : null

    const { error: insertError } = await supabase
      .from('memories')
      .insert([
        {
          user_id: user.id,
          category,
          milestone_type: resolvedMilestoneType,
          title,
          note,
          memory_date: memoryDate,
          image_url: urlData.publicUrl,
        },
      ])

    setUploading(false)

    if (insertError) {
      console.error(insertError)
      alert('Failed to save memory')
      return
    }

    const { data: updatedMemories } = await supabase
      .from('memories')
      .select('*')
      .eq('user_id', user.id)
      .order('memory_date', { ascending: true })

    setMemories(updatedMemories || [])

    // reset form
    setTitle('')
    setNote('')
    setCustomMilestone('')
    setFile(null)
    setPreview('')
  }

  async function deleteMemory(id) {
    const { error } = await supabase.from('memories').delete().eq('id', id)

    if (error) {
      console.error(error)
      alert('Failed to delete memory')
      return
    }

    setMemories((prev) => prev.filter((m) => m.id !== id))
  }

  let babyAgeMonths = null
  if (babyBirthDate) {
    const birth = new Date(babyBirthDate)
    const today = new Date()
    const diffDays = Math.floor((today - birth) / (1000 * 60 * 60 * 24))
    babyAgeMonths = Math.floor(diffDays / 30)
  }

  const showCollage = babyAgeMonths !== null && babyAgeMonths >= 12 && memories.length > 0

  return (
    <div>
      <Navbar />

      <div className="dashboard-shell">
        {/* Hero header */}
        <div
          className="card"
          style={{
            background: 'linear-gradient(135deg, #fdf0e8 0%, #f3e4f5 100%)',
            textAlign: 'center',
            padding: '32px 20px',
          }}
        >
          <p className="eyebrow">A story worth keeping</p>
          <h2 style={{ fontSize: '1.8rem', margin: '8px 0 6px' }}>📖 Memory Timeline</h2>
          <p className="muted">
            Pregnancy moments, ultrasounds, and every little first — all in one place.
          </p>
        </div>

        {/* First Year Collage */}
        {showCollage && (
          <div
            className="card"
            style={{
              background: 'linear-gradient(135deg, #fff8e8 0%, #fdeef0 100%)',
            }}
          >
            <p className="eyebrow">🎉 A Whole Year</p>
            <h3 style={{ margin: '4px 0 16px' }}>Your Baby's First Year Collage</h3>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                gap: '10px',
              }}
            >
              {memories
                .filter((m) => m.image_url)
                .map((m) => (
                  <div
                    key={m.id}
                    style={{
                      position: 'relative',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      aspectRatio: '1 / 1',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                    }}
                  >
                    <img
                      src={m.image_url}
                      alt={m.title || m.category}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        padding: '6px 8px',
                        background: 'linear-gradient(transparent, rgba(0,0,0,0.55))',
                        color: '#fff',
                        fontSize: '0.7rem',
                      }}
                    >
                      {m.milestone_type || m.category}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Upload form */}
        <div className="card">
          <h3 style={{ marginBottom: '12px' }}>✨ Add a Memory</h3>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                onClick={() => setCategory(c.id)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '20px',
                  border: category === c.id ? '2px solid #333' : '1px solid #ddd',
                  background: category === c.id ? c.color : '#fff',
                  cursor: 'pointer',
                }}
              >
                {c.icon} {c.label}
              </button>
            ))}
          </div>

          {category === 'Milestone' && (
            <div style={{ marginBottom: '12px' }}>
              <select
                value={milestoneType}
                onChange={(e) => setMilestoneType(e.target.value)}
                style={{ padding: '10px', width: '100%', marginBottom: '8px' }}
              >
                {MILESTONE_TYPES.map((mt) => (
                  <option key={mt} value={mt}>{mt}</option>
                ))}
              </select>

              {milestoneType === 'Other' && (
                <input
                  type="text"
                  placeholder="Name this milestone"
                  value={customMilestone}
                  onChange={(e) => setCustomMilestone(e.target.value)}
                  style={{ width: '100%', padding: '10px' }}
                />
              )}
            </div>
          )}

          <input
            type="text"
            placeholder="Title (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ width: '100%', padding: '10px', marginBottom: '10px' }}
          />

          <input
            type="date"
            value={memoryDate}
            onChange={(e) => setMemoryDate(e.target.value)}
            style={{ padding: '10px', marginBottom: '10px' }}
          />

          <textarea
            placeholder="Add a note (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            style={{ width: '100%', padding: '10px', marginBottom: '10px' }}
          />

          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files[0]
              if (f) {
                setFile(f)
                setPreview(URL.createObjectURL(f))
              }
            }}
            style={{ marginBottom: '10px' }}
          />

          {preview && (
            <div style={{ marginBottom: '10px' }}>
              <img
                src={preview}
                alt="Preview"
                style={{ width: '160px', borderRadius: '10px' }}
              />
            </div>
          )}

          <button onClick={handleUpload} disabled={uploading}>
            {uploading ? 'Saving...' : '💾 Save Memory'}
          </button>
        </div>

        {/* Timeline */}
        <div className="card">
          <h3 style={{ marginBottom: '20px' }}>🕰️ Your Timeline</h3>

          {loading ? (
            <p className="muted">Loading your memories…</p>
          ) : memories.length === 0 ? (
            <p className="muted">No memories added yet — start above!</p>
          ) : (
            <div style={{ position: 'relative', paddingLeft: '28px' }}>
              <div
                style={{
                  position: 'absolute',
                  left: '8px',
                  top: 0,
                  bottom: 0,
                  width: '2px',
                  background: '#eee',
                }}
              />

              {memories.map((m) => {
                const meta = getCategoryMeta(m.category)

                return (
                  <div key={m.id} style={{ position: 'relative', marginBottom: '28px' }}>
                    <div
                      style={{
                        position: 'absolute',
                        left: '-28px',
                        top: '4px',
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        background: meta.color,
                        border: '2px solid #fff',
                        boxShadow: '0 0 0 2px #eee',
                      }}
                    />

                    <div
                      style={{
                        border: '1px solid #eee',
                        borderRadius: '14px',
                        overflow: 'hidden',
                        display: 'flex',
                        flexWrap: 'wrap',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                      }}
                    >
                      {m.image_url && (
                        <img
                          src={m.image_url}
                          alt={m.title || m.category}
                          style={{
                            width: '160px',
                            height: '160px',
                            objectFit: 'cover',
                          }}
                        />
                      )}

                      <div style={{ padding: '14px', flex: 1, minWidth: '180px' }}>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '3px 10px',
                            borderRadius: '12px',
                            background: meta.color,
                            fontSize: '0.75rem',
                            marginBottom: '6px',
                          }}
                        >
                          {meta.icon} {m.milestone_type || m.category}
                        </span>

                        <div>
                          <strong>{m.title || m.milestone_type || m.category}</strong>
                        </div>

                        <small className="muted">{formatDate(m.memory_date)}</small>

                        {m.note && <p style={{ marginTop: '8px' }}>{m.note}</p>}

                        <button
                          onClick={() => deleteMemory(m.id)}
                          style={{
                            marginTop: '10px',
                            fontSize: '0.75rem',
                            background: 'none',
                            border: 'none',
                            color: '#c0392b',
                            cursor: 'pointer',
                            padding: 0,
                          }}
                        >
                          🗑️ Remove
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}