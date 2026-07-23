export default function WeekRing({ week, totalWeeks = 40 }) {
  const radius = 52
  const circumference = 2 * Math.PI * radius
  const progress = Math.min(week / totalWeeks, 1)
  const offset = circumference * (1 - progress)

  return (
    <div className="week-ring">
      <svg viewBox="0 0 120 120">
        <circle className="ring-bg" cx="60" cy="60" r={radius} />
        <circle
          className="ring-fill"
          cx="60"
          cy="60"
          r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="ring-label">
        <span className="num">{week}</span>
        <span className="unit">of {totalWeeks} weeks</span>
      </div>
    </div>
  )
}
