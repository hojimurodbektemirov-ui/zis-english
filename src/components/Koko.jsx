// Koko — 1–4-sinf qahramoni. mood: 'happy' | 'wow' | 'sad'
export default function Koko({ size = 160, mood = 'happy', className = '' }) {
  const mouth = mood === 'sad' ? 'M84 150q16 -12 32 0' : mood === 'wow' ? null : 'M84 142q16 14 32 0'
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="Koko" className={className}>
      <circle cx="52" cy="52" r="26" fill="#FFB547" /><circle cx="148" cy="52" r="26" fill="#FFB547" />
      <circle cx="52" cy="52" r="13" fill="#FFE0A8" /><circle cx="148" cy="52" r="13" fill="#FFE0A8" />
      <circle cx="100" cy="110" r="78" fill="#FFB547" />
      <ellipse cx="100" cy="135" rx="46" ry="36" fill="#FFE0A8" />
      <circle cx="72" cy="98" r="14" fill="#fff" /><circle cx="128" cy="98" r="14" fill="#fff" />
      <circle cx="75" cy="101" r="7" fill="#1F2340" /><circle cx="131" cy="101" r="7" fill="#1F2340" />
      <ellipse cx="100" cy="124" rx="10" ry="7" fill="#1F2340" />
      {mouth ? <path d={mouth} stroke="#1F2340" strokeWidth="5" fill="none" strokeLinecap="round" /> : <ellipse cx="100" cy="146" rx="9" ry="11" fill="#1F2340" />}
      <circle cx="58" cy="128" r="8" fill="#FF8A7A" opacity=".7" /><circle cx="142" cy="128" r="8" fill="#FF8A7A" opacity=".7" />
    </svg>
  )
}
