import type { Player } from '../types/game'

interface NumberPickerProps {
  players: Player[]
  value: number[]
  onChange: (value: number[]) => void
  mode?: 'single' | 'multi'
  label?: string
}

export const NumberPicker = ({ players, value, onChange, mode = 'multi', label }: NumberPickerProps) => {
  const toggle = (id: number) => {
    if (mode === 'single') {
      onChange(value.includes(id) ? [] : [id])
    } else {
      onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id])
    }
  }

  return (
    <div>
      {label && <span className="mb-1 block text-[10px] font-medium text-slate-400">{label}</span>}
      <div className="grid grid-cols-5 gap-1.5">
        {players.map((p) => {
          const selected = value.includes(p.id)
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => toggle(p.id)}
              className={`flex flex-col items-center rounded-md border px-1 py-1.5 transition-colors ${
                selected
                  ? 'border-amber-500 bg-amber-500 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-amber-400'
              }`}
            >
              <span className="text-sm font-bold leading-none">{p.id}号</span>
              <span
                className={`mt-1 w-full truncate text-[9px] leading-none ${
                  selected ? 'text-amber-100' : 'text-slate-400'
                }`}
              >
                {p.name}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
