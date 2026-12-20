// Vocab Tests rasmlari: vektor (SVG), shuning uchun har qanday ekranda tiniq. Bir xil uslub: qalin siyoh chiziq + tekis rang
const INK = '#1E1B4B', M = '#D5DCE6', MD = '#9AA8BC', W = '#E9AE62', WD = '#B97836', R = '#F05252', B = '#4F86F7', G = '#34B36B', Y = '#FACC48', O = '#F59E3A', S = '#334155'
export const TILE = '#FFFDF7'

// Quvursimon detal: siyoh kontur + ichki rang
const T = ({ d, w = 8, c = M }) => (<><path d={d} strokeWidth={w + 7} fill="none" /><path d={d} stroke={c} strokeWidth={w} fill="none" /></>)
const dot = (x, y, r = 2.6) => <circle key={x + '-' + y} cx={x} cy={y} r={r} fill={INK} stroke="none" />

const sawY = (x) => 80 - ((x - 40) * 18) / 70
const sawTeeth = 'M40 80 ' + Array.from({ length: 12 }, (_, i) => { const x = 40 + i * 6; return `L${x + 3} ${(sawY(x + 3) + 5).toFixed(1)} L${x + 6} ${sawY(x + 6).toFixed(1)}` }).join(' ') + ' L110 62 V50 L40 34 Z'
const graterHoles = [[38, [48, 58, 68]], [50, [45, 55, 65, 75]], [62, [43, 53, 63, 73]], [74, [41, 51, 61, 71, 81]], [86, [39, 49, 59, 69, 79]], [98, [37, 47, 57, 67, 77]]]

const ART = {
  colander: <>
    <path d="M46 92 L42 104 H78 L74 92" fill={MD} />
    <rect x="4" y="39" width="18" height="11" rx="5.5" fill={M} /><rect x="98" y="39" width="18" height="11" rx="5.5" fill={M} />
    <path d="M18 44 H102 L95 80 Q91 94 76 94 H44 Q29 94 25 80 Z" fill={M} />
    <rect x="13" y="37" width="94" height="10" rx="5" fill={MD} />
    {[34, 47, 60, 73, 86].map((x) => dot(x, 60))}{[40.5, 53.5, 66.5, 79.5].map((x) => dot(x, 72))}{[47, 60, 73].map((x) => dot(x, 84))}
  </>,
  whisk: <>
    <T d="M60 66 C24 54 28 8 60 8 C92 8 96 54 60 66" w={2.5} />
    <T d="M60 66 C40 52 42 10 60 8 C78 10 80 52 60 66" w={2.5} />
    <T d="M60 66 V8" w={2.5} />
    <rect x="53" y="70" width="14" height="40" rx="7" fill={R} />
    <rect x="50" y="63" width="20" height="11" rx="3" fill={MD} />
  </>,
  grater: <>
    <T d="M46 24 V12 Q46 8 50 8 H70 Q74 8 74 12 V24" w={5} c={R} />
    <path d="M84 22 L93 28 L103 102 L94 106 Z" fill={MD} />
    <path d="M36 22 H84 L94 106 H26 Z" fill={M} />
    {graterHoles.flatMap(([y, xs]) => xs.map((x) => <path key={x + '-' + y} d={`M${x} ${y} q3.5 -5 7 0`} strokeWidth="2.6" fill="none" />))}
  </>,
  ladle: <>
    <T d="M96 10 Q88 46 66 72" w={7} />
    <path d="M28 64 H86 Q86 100 57 100 Q28 100 28 64 Z" fill={M} />
    <ellipse cx="57" cy="64" rx="29" ry="7" fill={MD} />
  </>,
  rollingPin: <g transform="rotate(-20 60 60)">
    <rect x="4" y="53" width="26" height="14" rx="7" fill={WD} /><rect x="90" y="53" width="26" height="14" rx="7" fill={WD} />
    <rect x="25" y="43" width="70" height="34" rx="15" fill={W} />
    <path d="M38 54 Q60 50 82 54 M36 66 Q58 62 80 66" stroke={WD} strokeWidth="2.6" fill="none" />
  </g>,
  corkscrew: <>
    <T d="M60 46 q16 6 0 12 q-16 6 0 12 q16 6 0 12 q-16 6 0 12 l0 10" w={4} c={MD} />
    <T d="M60 30 V48" w={5} />
    <rect x="18" y="14" width="84" height="18" rx="9" fill={W} />
    <path d="M30 23 H90" stroke={WD} strokeWidth="2.6" />
  </>,
  tongs: <>
    <T d="M53 20 Q46 44 32 104" w={8} /><T d="M67 20 Q74 44 88 104" w={8} />
    <T d="M51 32 Q47 48 43 64" w={8} c={R} /><T d="M69 32 Q73 48 77 64" w={8} c={R} />
    <T d="M53 20 Q60 2 67 20" w={8} />
    <circle cx="32" cy="104" r="7" fill={M} /><circle cx="88" cy="104" r="7" fill={M} />
  </>,
  peeler: <>
    <T d="M46 62 V28 Q46 14 60 14 Q74 14 74 28 V62" w={5} c={MD} />
    <rect x="54" y="22" width="12" height="32" rx="3" fill={M} />
    <path d="M60 26 V50" strokeWidth="2.4" />
    <rect x="48" y="58" width="24" height="52" rx="11" fill={G} />
    <circle cx="60" cy="98" r="4.5" fill={TILE} />
  </>,

  spanner: <g transform="rotate(-45 60 60)">
    <rect x="52" y="28" width="16" height="64" rx="6" fill={M} />
    <circle cx="60" cy="24" r="18" fill={M} />
    <rect x="53" y="2" width="14" height="22" fill={TILE} stroke="none" />
    <path d="M53 7 V24 H67 V7" fill="none" />
    <circle cx="60" cy="98" r="16" fill={M} />
    <circle cx="60" cy="98" r="7" fill={TILE} />
  </g>,
  screwdriver: <g transform="rotate(35 60 60)">
    <rect x="56" y="12" width="8" height="44" fill={M} />
    <path d="M56 12 L60 4 L64 12 Z" fill={MD} />
    <rect x="50" y="52" width="20" height="9" rx="2" fill={MD} />
    <path d="M46 64 Q46 58 52 58 H68 Q74 58 74 64 V104 Q74 112 66 112 H54 Q46 112 46 104 Z" fill={R} />
    <path d="M54 68 V102 M60 68 V102 M66 68 V102" stroke="#B91C1C" strokeWidth="3" />
  </g>,
  saw: <>
    <path d={sawTeeth} fill={M} />
    <path d="M8 30 Q8 22 16 22 H42 Q48 22 48 30 V86 Q48 92 42 92 H24 Q8 92 8 74 Z" fill={W} />
    <rect x="17" y="38" width="19" height="34" rx="9.5" fill={TILE} />
    <circle cx="43" cy="44" r="2.5" fill={MD} /><circle cx="43" cy="72" r="2.5" fill={MD} />
  </>,
  pliers: <>
    <T d="M57 58 Q46 82 38 110" w={11} c={R} /><T d="M63 58 Q74 82 82 110" w={11} c={R} />
    <path d="M51 8 Q56 5 60 8 Q64 5 69 8 L67 46 H53 Z" fill={M} />
    <path d="M60 9 V44" strokeWidth="2.6" />
    <circle cx="60" cy="52" r="9" fill={MD} /><circle cx="60" cy="52" r="3" fill={INK} stroke="none" />
  </>,
  drill: <>
    <T d="M103 34 H117" w={3} />
    <rect x="91" y="27" width="13" height="14" rx="3" fill={MD} />
    <rect x="33" y="88" width="44" height="18" rx="4" fill={S} />
    <path d="M16 30 Q16 22 24 22 H82 Q92 22 92 34 Q92 46 82 46 H62 L68 90 H44 L40 46 H24 Q16 46 16 38 Z" fill={B} />
    <path d="M50 54 L54 84" stroke="#2F5FCC" strokeWidth="3" />
    <rect x="41" y="48" width="8" height="12" rx="3" fill={Y} />
    <path d="M28 29 V39 M34 29 V39" strokeWidth="2.6" />
  </>,
  tape: <>
    <rect x="58" y="74" width="54" height="14" fill="#FEF3C7" />
    <path d="M66 74 V81 M72 74 V79 M78 74 V81 M84 74 V79 M90 74 V81 M96 74 V79 M102 74 V81" strokeWidth="2" />
    <rect x="109" y="70" width="5" height="22" rx="1.5" fill={MD} />
    <rect x="30" y="22" width="20" height="9" rx="3" fill={S} />
    <rect x="10" y="28" width="66" height="66" rx="18" fill={Y} />
    <circle cx="43" cy="61" r="15" fill={S} /><circle cx="43" cy="61" r="5" fill={MD} />
  </>,
  chisel: <g transform="rotate(30 60 60)">
    <path d="M50 58 V14 H70 V58 Z" fill={M} />
    <path d="M50 24 L70 14" strokeWidth="2.5" />
    <rect x="51" y="56" width="18" height="10" rx="2" fill={MD} />
    <path d="M50 66 H70 L72 104 Q72 112 60 112 Q48 112 48 104 Z" fill={W} />
    <path d="M56 74 Q58 90 56 104" stroke={WD} strokeWidth="2.5" fill="none" />
  </g>,
  brush: <g transform="rotate(25 60 60)">
    <path d="M54 62 H66 L64 108 Q60 114 56 108 Z" fill={R} />
    <rect x="48" y="46" width="24" height="18" rx="3" fill={MD} />
    <path d="M48 52 H72 M48 58 H72" strokeWidth="2.2" />
    <path d="M49 46 Q46 24 52 12 Q60 5 68 12 Q74 24 71 46 Z" fill="#F2C14E" />
    <path d="M52 12 Q60 5 68 12 Q71 18 71 25 Q60 30 49 25 Q49 18 52 12 Z" fill={B} />
    <path d="M56 30 V42 M60 31 V43 M64 30 V42" stroke="#B9892A" strokeWidth="2" />
  </g>,

  tent: <>
    <path d="M60 18 V8" /><path d="M60 8 L73 12 L60 16 Z" fill={R} />
    <path d="M60 18 L108 98 H12 Z" fill={G} />
    <path d="M60 18 L108 98 H86 Z" fill="#1F8A50" />
    <path d="M60 44 L82 98 H38 Z" fill="#145C36" />
    <path d="M60 44 L68 98 H60 Z" fill="#FDE68A" />
    <path d="M6 100 H114" />
  </>,
  compass: <>
    <circle cx="60" cy="16" r="6" fill={TILE} strokeWidth="4" />
    <circle cx="60" cy="64" r="44" fill={MD} />
    <circle cx="60" cy="64" r="35" fill={TILE} />
    <path d="M60 31 V36 M60 92 V97 M27 64 H32 M88 64 H93" strokeWidth="2.6" />
    <text x="60" y="47" textAnchor="middle" fontSize="13" fontWeight="800" fill={INK} stroke="none" fontFamily="Inter, sans-serif">N</text>
    <g transform="rotate(25 60 64)"><path d="M60 36 L67 64 H53 Z" fill={R} /><path d="M60 92 L67 64 H53 Z" fill="#64748B" /></g>
    <circle cx="60" cy="64" r="4" fill={MD} />
  </>,
  binoculars: <>
    <rect x="26" y="22" width="20" height="20" rx="5" fill={S} /><rect x="74" y="22" width="20" height="20" rx="5" fill={S} />
    <rect x="15" y="38" width="42" height="66" rx="17" fill={S} /><rect x="63" y="38" width="42" height="66" rx="17" fill={S} />
    <rect x="46" y="48" width="28" height="18" rx="6" fill={MD} />
    <rect x="54" y="36" width="12" height="13" rx="3" fill="#475569" />
    <circle cx="36" cy="84" r="13" fill={B} /><circle cx="84" cy="84" r="13" fill={B} />
    <circle cx="31" cy="79" r="4" fill="#BFDBFE" stroke="none" /><circle cx="79" cy="79" r="4" fill="#BFDBFE" stroke="none" />
  </>,
  backpack: <>
    <rect x="19" y="50" width="12" height="42" rx="5" fill="#9A3412" /><rect x="89" y="50" width="12" height="42" rx="5" fill="#9A3412" />
    <T d="M49 20 Q60 6 71 20" w={4} c="#9A3412" />
    <path d="M28 36 Q28 18 60 18 Q92 18 92 36 V100 Q92 108 84 108 H36 Q28 108 28 100 Z" fill={O} />
    <path d="M28 36 Q28 18 60 18 Q92 18 92 36 V54 Q60 62 28 54 Z" fill="#E8761C" />
    <rect x="40" y="50" width="8" height="14" rx="2" fill="#7C2D12" /><rect x="72" y="50" width="8" height="14" rx="2" fill="#7C2D12" />
    <rect x="38" y="70" width="44" height="30" rx="8" fill="#E8761C" />
    <path d="M44 78 H76" strokeWidth="2.6" />
  </>,
  torch: <>
    <path d="M92 34 L118 18 V102 L92 86 Z" fill="#FDE68A" stroke="none" />
    <rect x="7" y="50" width="9" height="20" rx="3" fill={MD} />
    <rect x="12" y="48" width="62" height="24" rx="6" fill={S} />
    <path d="M24 52 V68 M30 52 V68" stroke="#64748B" strokeWidth="2.6" />
    <rect x="40" y="41" width="13" height="9" rx="3" fill={R} />
    <path d="M72 44 L92 32 V88 L72 76 Z" fill={MD} />
    <rect x="90" y="32" width="5" height="56" rx="2" fill="#FEF9C3" />
  </>,
  sleepingBag: <>
    <path d="M36 12 Q60 2 84 12 Q94 60 84 108 H36 Q26 60 36 12 Z" fill={B} />
    <path d="M44 20 Q60 12 76 20 Q78 38 60 40 Q42 38 44 20 Z" fill="#2E5BBA" />
    <path d="M33 58 Q60 64 87 58 M32 76 Q60 82 88 76 M33 94 Q60 100 87 94" stroke="#2E5BBA" strokeWidth="3" fill="none" />
    <path d="M76 42 L81 104" stroke={Y} strokeWidth="3" />
    <rect x="72" y="38" width="8" height="10" rx="2" fill={Y} />
  </>,
  campfire: <>
    <T d="M24 98 L92 80" w={12} c={WD} /><T d="M28 80 L96 98" w={12} c={W} />
    <path d="M60 10 C74 30 90 44 84 68 C80 84 40 84 36 68 C32 52 44 44 48 28 C52 38 56 40 60 10 Z" fill={O} />
    <path d="M60 40 C68 50 74 58 70 70 C68 78 52 78 50 70 C48 62 56 56 60 40 Z" fill={Y} />
    <circle cx="34" cy="30" r="2.6" fill={O} stroke="none" /><circle cx="88" cy="26" r="2.6" fill={O} stroke="none" /><circle cx="80" cy="12" r="2" fill={O} stroke="none" />
    {[[20, 101, 10], [40, 107, 9], [60, 109, 9], [80, 107, 9], [100, 101, 10]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.7} fill={MD} />)}
  </>,
  map: <>
    <path d="M12 26 L42 16 L78 26 L108 16 V94 L78 104 L42 94 L12 104 Z" fill="#FFF1C9" />
    <path d="M42 16 L78 26 V104 L42 94 Z" fill="#FBE3A1" />
    <path d="M15 70 Q30 60 40 72 Q34 86 15 90 Z" fill="#93C5FD" stroke="none" />
    <circle cx="90" cy="40" r="6" fill={G} stroke="none" /><circle cx="99" cy="49" r="5" fill={G} stroke="none" /><circle cx="86" cy="52" r="5" fill={G} stroke="none" />
    <path d="M24 50 Q44 38 56 56 T90 70" stroke={R} strokeWidth="3" strokeDasharray="5 5" fill="none" />
    <path d="M87 65 L96 74 M96 65 L87 74" stroke={R} strokeWidth="3.6" />
    <path d="M12 26 L42 16 L78 26 L108 16 V94 L78 104 L42 94 L12 104 Z M42 16 V94 M78 26 V104" fill="none" />
  </>,
}

export const ART_NAMES = Object.keys(ART)

export function Art({ name, className = '' }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true" focusable="false">
      <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">{ART[name]}</g>
    </svg>
  )
}
