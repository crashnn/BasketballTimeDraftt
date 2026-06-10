import { useMemo, useState } from 'react'
import {
  ChevronDown,
  Shuffle,
  Search,
  Undo2,
  Trophy,
  RotateCcw,
  Star,
  Check,
} from 'lucide-react'

function BasketballIcon({ size = 24, className = '', strokeWidth = 1.8 }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M4.93 4.93 19.07 19.07" />
      <path d="M19.07 4.93 4.93 19.07" />
      <path d="M2 12c3 0 7 1.5 10 5 3-3.5 7-5 10-5" />
      <path d="M2 12c3 0 7-1.5 10-5 3 3.5 7 5 10 5" />
    </svg>
  )
}

const TEAM_KEYS = ['A', 'B', 'C', 'D']
const TEAM_META = {
  A: { name: 'Takım A', hex: '#ff7a18', soft: 'rgba(255,122,24,0.14)' },
  B: { name: 'Takım B', hex: '#fbbf24', soft: 'rgba(251,191,36,0.14)' },
  C: { name: 'Takım C', hex: '#38bdf8', soft: 'rgba(56,189,248,0.14)' },
  D: { name: 'Takım D', hex: '#f43f5e', soft: 'rgba(244,63,94,0.14)' },
}


const PICK_SEQUENCE = ['A','B','C','D','D','C','B','A','A','B','C','D']
const TOTAL_PICKS = PICK_SEQUENCE.length

const STEPS = [
  { key: 'players', label: '1. Oyuncular' },
  { key: 'captains', label: '2. Kaptanlar' },
  { key: 'lottery', label: '3. Kura' },
  { key: 'draft', label: '4. Draft' },
  { key: 'result', label: '5. Sonuç' },
]

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function findCaptainIdxOfTeam(teamAssign, team) {
  const entry = Object.entries(teamAssign).find(([, t]) => t === team)
  return entry ? Number(entry[0]) : null
}

function Header({ title, subtitle }) {
  return (
    <div className="mb-6 text-center sm:text-left">
      <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
        {title}
      </h1>
      {subtitle && (
        <p className="text-sm sm:text-base text-zinc-400 mt-1.5 max-w-2xl sm:max-w-2xl mx-auto sm:mx-0">
          {subtitle}
        </p>
      )}
    </div>
  )
}

function Stepper({ step }) {
  const idx = STEPS.findIndex((s) => s.key === step)
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-8">
      {STEPS.map((s, i) => {
        const active = s.key === step
        const done = i < idx
        return (
          <div key={s.key} className="flex items-center gap-2 sm:gap-3">
            <div
              className={
                'px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition ' +
                (active
                  ? 'bg-court text-ink border-court'
                  : done
                  ? 'bg-ink-2 text-court border-court/40'
                  : 'bg-ink-2 text-zinc-400 border-line')
              }
            >
              {s.label}
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={'w-4 sm:w-8 h-px ' + (done ? 'bg-court/60' : 'bg-line')}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

function PlayersStep({ players, setPlayers, validPlayerCount, playersReady, onNext }) {
  return (
    <section>
      <Header
        title="Oyuncuları gir"
        subtitle="Topluluk için oynayacak 16 arkadaşı listele."
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {players.map((p, i) => (
          <label
            key={i}
            className="group bg-ink-2 border border-line rounded-xl px-3 py-2 flex items-center gap-3 focus-within:border-court transition"
          >
            <span className="text-xs text-zinc-500 font-mono w-6">
              {String(i + 1).padStart(2, '0')}
            </span>
            <input
              value={p}
              onChange={(e) => {
                const next = [...players]
                next[i] = e.target.value
                setPlayers(next)
              }}
              placeholder={`Oyuncu ${i + 1}`}
              className="bg-transparent outline-none w-full text-sm sm:text-base placeholder:text-zinc-600 text-white"
            />
          </label>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          onClick={onNext}
          disabled={!playersReady}
          className="bg-court text-ink font-semibold px-5 py-2.5 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed hover:bg-court-dark transition"
        >
          Devam → Kaptanlar
        </button>
        <span className="text-sm text-zinc-500 ml-auto">
          {validPlayerCount}/16 dolu
        </span>
      </div>
    </section>
  )
}

function CaptainsStep({ players, captainIdxs, setCaptainIdxs, captainsReady, onBack, onNext }) {
  function toggleCaptain(i) {
    if (captainIdxs.includes(i)) {
      setCaptainIdxs(captainIdxs.filter((x) => x !== i))
    } else if (captainIdxs.length < 4) {
      setCaptainIdxs([...captainIdxs, i])
    }
  }

  return (
    <section>
      <Header
        title="4 kaptanı seç"
        subtitle="16 oyuncu arasından 4 kaptan belirle. A, B, C, D takımları kura ile rastgele atanacak."
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
        {players.map((p, i) => {
          const selected = captainIdxs.includes(i)
          const order = selected ? captainIdxs.indexOf(i) + 1 : null
          return (
            <button
              key={i}
              onClick={() => toggleCaptain(i)}
              className={
                'text-left px-3 py-2.5 rounded-xl border transition flex items-center gap-2 ' +
                (selected
                  ? 'bg-court/15 border-court text-court'
                  : 'bg-ink-2 border-line text-zinc-200 hover:border-court/40')
              }
            >
              <span
                className={
                  'w-6 h-6 rounded-md border flex items-center justify-center text-[10px] font-bold ' +
                  (selected
                    ? 'bg-court border-court text-ink'
                    : 'border-line text-zinc-600')
                }
              >
                {selected ? order : <Star size={12} />}
              </span>
              <span className="truncate text-sm">{p}</span>
            </button>
          )
        })}
      </div>

      <div className="mt-6 flex gap-3">
        <button
          onClick={onBack}
          className="text-zinc-300 px-4 py-2 rounded-xl border border-line hover:border-court/60 transition text-sm"
        >
          ← Geri
        </button>
        <button
          onClick={onNext}
          disabled={!captainsReady}
          className="bg-court text-ink font-semibold px-5 py-2.5 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed hover:bg-court-dark transition ml-auto"
        >
          Devam → Kura ({captainIdxs.length}/4)
        </button>
      </div>
    </section>
  )
}

function LotteryStep({
  players,
  captainIdxs,
  teamAssign,
  setTeamAssign,
  lotteryAnim,
  setLotteryAnim,
  onBack,
  onNext,
}) {
  function draw() {
    setLotteryAnim(true)
    let ticks = 0
    const t = setInterval(() => {
      ticks++
      const shuffled = shuffle(captainIdxs)
      const next = {}
      shuffled.forEach((idx, i) => (next[idx] = TEAM_KEYS[i]))
      setTeamAssign(next)
      if (ticks > 18) {
        clearInterval(t)
        setLotteryAnim(false)
      }
    }, 80)
  }

  const ready = Object.keys(teamAssign).length === 4

  return (
    <section>
      <Header
        title="Kura çekimi"
        subtitle="4 kaptan A, B, C, D takımlarına rastgele atanıyor. Sıra A → B → C → D olarak başlayacak."
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {TEAM_KEYS.map((team) => {
          const meta = TEAM_META[team]
          const captainIdx = findCaptainIdxOfTeam(teamAssign, team)
          return (
            <div
              key={team}
              className="rounded-2xl border p-4 text-center min-h-[150px] flex flex-col items-center justify-center gap-2"
              style={{ borderColor: meta.hex, background: meta.soft }}
            >
              <div className="text-xs uppercase tracking-widest text-zinc-400">
                Takım
              </div>
              <div className="text-4xl font-bold" style={{ color: meta.hex }}>
                {team}
              </div>
              <div className="text-sm text-white truncate max-w-full font-medium">
                {captainIdx != null ? players[captainIdx] : '—'}
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          onClick={onBack}
          className="text-zinc-300 px-4 py-2 rounded-xl border border-line hover:border-court/60 transition text-sm"
        >
          ← Geri
        </button>
        <button
          onClick={draw}
          disabled={lotteryAnim}
          className="bg-court text-ink font-semibold px-5 py-2.5 rounded-xl disabled:opacity-60 hover:bg-court-dark transition flex items-center gap-2"
        >
          <Shuffle size={16} className={lotteryAnim ? 'animate-spin' : ''} />
          {ready ? 'Tekrar çek' : 'Kura çek'}
        </button>
        <button
          onClick={onNext}
          disabled={!ready || lotteryAnim}
          className="bg-ink-2 text-court font-semibold px-5 py-2.5 rounded-xl border border-court/40 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-court/10 transition ml-auto"
        >
          Drafta başla →
        </button>
      </div>
    </section>
  )
}

function PickSelector({ availableIdxs, players, onPick, accent }) {
  const [q, setQ] = useState('')
  const filtered = availableIdxs.filter((i) =>
    players[i].toLowerCase().includes(q.trim().toLowerCase())
  )
  return (
    <div>
      <div className="relative mb-2">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
        />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Oyuncu ara…"
          className="w-full bg-ink border border-line rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:border-court text-white"
        />
      </div>
      <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto">
        {filtered.map((i) => (
          <button
            key={i}
            onClick={() => onPick(i)}
            className="px-3 py-1.5 rounded-lg text-sm bg-ink border border-line text-zinc-200 hover:text-white transition"
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = accent)}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = '')}
          >
            {players[i]}
          </button>
        ))}
        {filtered.length === 0 && (
          <div className="text-xs text-zinc-600 px-1 py-2">
            Eşleşen oyuncu yok.
          </div>
        )}
      </div>
    </div>
  )
}

function TeamMiniCard({ team, players, teamAssign, picks }) {
  const meta = TEAM_META[team]
  const captainIdx = findCaptainIdxOfTeam(teamAssign, team)
  const drafted = []
  for (let i = 0; i < TOTAL_PICKS; i++) {
    if (PICK_SEQUENCE[i] === team && picks[i] != null) drafted.push(picks[i])
  }
  return (
    <div
      className="rounded-xl border p-3"
      style={{ borderColor: meta.hex, background: meta.soft }}
    >
      <div className="flex items-center gap-2 mb-1.5">
        <div
          className="w-7 h-7 rounded-md flex items-center justify-center font-bold text-white text-xs"
          style={{ backgroundColor: meta.hex }}
        >
          {team}
        </div>
        <div className="text-sm font-semibold text-white">{meta.name}</div>
        <div className="ml-auto text-[10px] text-zinc-500">
          {1 + drafted.length}/4
        </div>
      </div>
      <ul className="text-sm space-y-0.5">
        <li className="text-zinc-200 truncate">
          {captainIdx != null ? players[captainIdx] : '—'}
          <span className="text-[10px] text-zinc-500 ml-1">(K)</span>
        </li>
        {drafted.map((pIdx, i) => (
          <li key={i} className="text-zinc-300 truncate">
            {players[pIdx]}
          </li>
        ))}
        {Array.from({ length: 3 - drafted.length }).map((_, i) => (
          <li key={'e' + i} className="text-zinc-700">
            —
          </li>
        ))}
      </ul>
    </div>
  )
}

function DraftStep({
  players,
  teamAssign,
  picks,
  setPicks,
  currentPick,
  setCurrentPick,
  openRound,
  setOpenRound,
  availablePlayerIdxs,
  onFinish,
}) {
  const rounds = [0, 1, 2]
  const allDone = currentPick >= TOTAL_PICKS

  function pickPlayer(playerIdx) {
    const next = currentPick + 1
    setPicks({ ...picks, [currentPick]: playerIdx })
    setCurrentPick(next)
    const nextRound = Math.floor(next / 4)
    if (nextRound !== Math.floor(currentPick / 4) && nextRound < 3) {
      setOpenRound(nextRound)
    }
    if (next === TOTAL_PICKS) onFinish()
  }

  function undo() {
    if (currentPick === 0) return
    const prev = currentPick - 1
    const next = { ...picks }
    delete next[prev]
    setPicks(next)
    setCurrentPick(prev)
    setOpenRound(Math.floor(prev / 4))
  }

  const onClockTeam = !allDone ? PICK_SEQUENCE[currentPick] : null
  const onClockMeta = onClockTeam ? TEAM_META[onClockTeam] : null
  const onClockCaptainIdx = onClockTeam
    ? findCaptainIdxOfTeam(teamAssign, onClockTeam)
    : null

  return (
    <section>
      <Header
        title="Draft"
        subtitle="3 tur, 12 seçim. Yılan (snake) sistemi: 1. tur A→B→C→D, 2. tur D→C→B→A, 3. tur A→B→C→D."
      />

      {!allDone && onClockMeta && (
        <div
          className="rounded-2xl border p-4 mb-6 flex flex-wrap items-center gap-4"
          style={{ borderColor: onClockMeta.hex, background: onClockMeta.soft }}
        >
          <div className="text-xs uppercase tracking-widest text-zinc-400">
            Pick #{currentPick + 1}
          </div>
          <div className="text-xl font-bold" style={{ color: onClockMeta.hex }}>
            {onClockMeta.name}
          </div>
          <div className="text-zinc-300">
            Kaptan:{' '}
            <span className="font-medium text-white">
              {onClockCaptainIdx != null ? players[onClockCaptainIdx] : ''}
            </span>
          </div>
          <div className="ml-auto text-sm text-zinc-400">
            Tur {Math.floor(currentPick / 4) + 1} / 3
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="space-y-3">
          {rounds.map((r) => {
            const startPick = r * 4
            const open = openRound === r
            const roundDone = currentPick > startPick + 3
            const dirLabel =
              r % 2 === 0 ? 'A → B → C → D' : 'D → C → B → A'
            return (
              <div
                key={r}
                className="bg-ink-2 border border-line rounded-2xl overflow-hidden"
              >
                <button
                  onClick={() => setOpenRound(open ? -1 : r)}
                  className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-white/[0.02] transition"
                >
                  <div className="text-sm font-mono text-zinc-500">Tur {r + 1}</div>
                  <div className="text-zinc-200 font-medium text-sm">{dirLabel}</div>
                  <div className="ml-auto flex items-center gap-2 text-zinc-300">
                    {roundDone && (
                      <span className="text-xs text-court flex items-center gap-1">
                        <Check size={12} /> tamam
                      </span>
                    )}
                    <ChevronDown
                      size={16}
                      className={'transition ' + (open ? 'rotate-180' : '')}
                    />
                  </div>
                </button>
                {open && (
                  <div className="border-t border-line divide-y divide-line/70">
                    {[0, 1, 2, 3].map((i) => {
                      const pickIdx = startPick + i
                      const team = PICK_SEQUENCE[pickIdx]
                      const meta = TEAM_META[team]
                      const captainIdx = findCaptainIdxOfTeam(teamAssign, team)
                      const playerIdx = picks[pickIdx]
                      const isCurrent = pickIdx === currentPick
                      const isFuture = pickIdx > currentPick

                      return (
                        <div
                          key={pickIdx}
                          className={
                            'p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3 ' +
                            (isCurrent ? 'bg-white/[0.03]' : '')
                          }
                        >
                          <div className="flex items-center gap-3 sm:w-56 shrink-0">
                            <div
                              className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm text-white"
                              style={{ backgroundColor: meta.hex }}
                            >
                              {team}
                            </div>
                            <div>
                              <div className="text-xs text-zinc-500">
                                #{pickIdx + 1} · Kaptan
                              </div>
                              <div className="text-sm text-zinc-200 truncate">
                                {captainIdx != null ? players[captainIdx] : ''}
                              </div>
                            </div>
                          </div>

                          <div className="flex-1 min-w-0">
                            {playerIdx != null ? (
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-court uppercase tracking-widest">
                                  seçildi
                                </span>
                                <span className="font-medium text-white truncate">
                                  {players[playerIdx]}
                                </span>
                              </div>
                            ) : isCurrent ? (
                              <PickSelector
                                availableIdxs={availablePlayerIdxs}
                                players={players}
                                onPick={pickPlayer}
                                accent={meta.hex}
                              />
                            ) : isFuture ? (
                              <span className="text-sm text-zinc-600">beklemede…</span>
                            ) : (
                              <span className="text-sm text-zinc-600">—</span>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <aside className="space-y-3">
          <div className="text-xs uppercase tracking-widest text-zinc-500 px-1">
            Anlık kadrolar
          </div>
          {TEAM_KEYS.map((t) => (
            <TeamMiniCard
              key={t}
              team={t}
              players={players}
              teamAssign={teamAssign}
              picks={picks}
            />
          ))}
          <button
            onClick={undo}
            disabled={currentPick === 0}
            className="w-full text-zinc-300 px-4 py-2 rounded-xl border border-line hover:border-court/60 transition text-sm disabled:opacity-40 flex items-center justify-center gap-2"
          >
            <Undo2 size={14} />
            Son seçimi geri al
          </button>
        </aside>
      </div>
    </section>
  )
}

function ResultStep({ players, teamAssign, picks, onBack, onReset }) {
  return (
    <section>
      <div className="mb-6 text-center sm:text-left flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-court/20 border border-court flex items-center justify-center text-court mx-auto sm:mx-0">
          <Trophy size={24} />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
            Takımlar hazır
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 mt-1">
            Draft tamamlandı. Maç vakti.
          </p>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        {TEAM_KEYS.map((t) => {
          const meta = TEAM_META[t]
          const captainIdx = findCaptainIdxOfTeam(teamAssign, t)
          const roster = []
          for (let i = 0; i < TOTAL_PICKS; i++) {
            if (PICK_SEQUENCE[i] === t && picks[i] != null) {
              roster.push(picks[i])
            }
          }
          return (
            <div
              key={t}
              className="rounded-2xl border p-4"
              style={{ borderColor: meta.hex, background: meta.soft }}
            >
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white"
                  style={{ backgroundColor: meta.hex }}
                >
                  {t}
                </div>
                <div>
                  <div className="font-semibold text-white">{meta.name}</div>
                  <div className="text-xs text-zinc-400">
                    Kaptan: {captainIdx != null ? players[captainIdx] : '—'}
                  </div>
                </div>
              </div>
              <ol className="space-y-1.5">
                {[captainIdx, ...roster].map((pIdx, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-3 text-sm bg-ink/40 px-3 py-2 rounded-lg"
                  >
                    <span className="text-xs font-mono text-zinc-500 w-5">
                      {i + 1}.
                    </span>
                    <span className="text-zinc-100 truncate">
                      {pIdx != null ? players[pIdx] : ''}
                    </span>
                    {i === 0 && (
                      <span
                        className="ml-auto text-[10px] uppercase tracking-widest font-semibold"
                        style={{ color: meta.hex }}
                      >
                        kaptan
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          )
        })}
      </div>
      <div className="mt-8 flex gap-3">
        <button
          onClick={onBack}
          className="text-zinc-300 px-4 py-2 rounded-xl border border-line hover:border-court/60 transition text-sm"
        >
          ← Drafta dön
        </button>
        <button
          onClick={onReset}
          className="bg-court text-ink font-semibold px-5 py-2.5 rounded-xl hover:bg-court-dark transition ml-auto"
        >
          Yeniden başla
        </button>
      </div>
    </section>
  )
}

function App() {
  const [step, setStep] = useState('players')
  const [players, setPlayers] = useState(() => Array(16).fill(''))
  const [captainIdxs, setCaptainIdxs] = useState([])
  const [teamAssign, setTeamAssign] = useState({}) // playerIdx -> team key, set by lottery
  const [lotteryAnim, setLotteryAnim] = useState(false)
  const [picks, setPicks] = useState({})
  const [currentPick, setCurrentPick] = useState(0)
  const [openRound, setOpenRound] = useState(0)

  const validPlayerCount = players.filter((p) => p.trim()).length
  const playersReady = validPlayerCount === 16
  const captainsReady = captainIdxs.length === 4

  const playerToTeam = useMemo(() => {
    const map = {}
    for (const [pIdx, team] of Object.entries(teamAssign)) map[pIdx] = team
    for (const [pickIdx, pIdx] of Object.entries(picks)) {
      const team = PICK_SEQUENCE[Number(pickIdx)]
      if (team) map[pIdx] = team
    }
    return map
  }, [teamAssign, picks])

  const availablePlayerIdxs = useMemo(
    () => players.map((_, i) => i).filter((i) => playerToTeam[i] === undefined),
    [players, playerToTeam]
  )

  function resetAll() {
    setPlayers(Array(16).fill(''))
    setCaptainIdxs([])
    setTeamAssign({})
    setPicks({})
    setCurrentPick(0)
    setOpenRound(0)
    setStep('players')
  }

  return (
    <div className="min-h-full relative">
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 flex items-center justify-center pointer-events-none overflow-hidden"
      >
        <img
          src="/logo.png"
          alt=""
          className="w-[90vmin] max-w-[900px] opacity-[0.04] select-none"
          draggable="false"
        />
      </div>

      <div className="relative z-10">
        <header className="border-b border-line backdrop-blur-sm bg-black/40">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-5 relative">
            <button
              onClick={resetAll}
              className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-court transition flex items-center gap-1.5"
            >
              <RotateCcw size={14} />
              <span className="hidden sm:inline">Sıfırla</span>
            </button>
            <div className="flex flex-col items-center justify-center gap-2">
              <div className="flex items-center gap-3 sm:gap-4">
                <img
                  src="/logo.png"
                  alt="Basketball Time"
                  className="h-28 sm:h-32 w-auto drop-shadow-[0_0_18px_rgba(255,122,24,0.35)]"
                  draggable="false"
                />
              </div>
              <div className="text-[10px] sm:text-xs text-zinc-500 uppercase tracking-[0.25em]">
                Draftın Kralı Burada
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <Stepper step={step} />

        {step === 'players' && (
          <PlayersStep
            players={players}
            setPlayers={setPlayers}
            validPlayerCount={validPlayerCount}
            playersReady={playersReady}
            onNext={() => setStep('captains')}
          />
        )}

        {step === 'captains' && (
          <CaptainsStep
            players={players}
            captainIdxs={captainIdxs}
            setCaptainIdxs={setCaptainIdxs}
            captainsReady={captainsReady}
            onBack={() => setStep('players')}
            onNext={() => {
              setTeamAssign({})
              setStep('lottery')
            }}
          />
        )}

        {step === 'lottery' && (
          <LotteryStep
            players={players}
            captainIdxs={captainIdxs}
            teamAssign={teamAssign}
            setTeamAssign={setTeamAssign}
            lotteryAnim={lotteryAnim}
            setLotteryAnim={setLotteryAnim}
            onBack={() => setStep('captains')}
            onNext={() => {
              setPicks({})
              setCurrentPick(0)
              setOpenRound(0)
              setStep('draft')
            }}
          />
        )}

        {step === 'draft' && (
          <DraftStep
            players={players}
            teamAssign={teamAssign}
            picks={picks}
            setPicks={setPicks}
            currentPick={currentPick}
            setCurrentPick={setCurrentPick}
            openRound={openRound}
            setOpenRound={setOpenRound}
            availablePlayerIdxs={availablePlayerIdxs}
            onFinish={() => setStep('result')}
          />
        )}

        {step === 'result' && (
          <ResultStep
            players={players}
            teamAssign={teamAssign}
            picks={picks}
            onBack={() => setStep('draft')}
            onReset={resetAll}
          />
        )}
        </main>

        <footer className="border-t border-line py-6 text-center text-xs text-zinc-600 backdrop-blur-sm bg-black/40">
          Basketball Time Grubu İçin Geliştirilmiş Draft Uygulamasıdır.
        </footer>
      </div>
    </div>
  )
}

export default App
