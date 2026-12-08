import { useState } from 'react'
import type { Player } from '../types/game'
import { MAX_PLAYERS, MIN_PLAYERS } from '../types/game'

interface SetupScreenProps {
  hasCurrent: boolean
  onStart: (playerCount: number, players: Player[]) => void
  onResume: () => void
  onOpenSaves: () => void
}

export const SetupScreen = ({ hasCurrent, onStart, onResume, onOpenSaves }: SetupScreenProps) => {
  const [count, setCount] = useState(5)
  const [names, setNames] = useState<Record<number, string>>({})

  const start = () => {
    const players: Player[] = Array.from({ length: count }, (_, i) => ({
      id: i + 1,
      name: (names[i + 1] ?? '').trim() || `${i + 1}号玩家`,
    }))
    onStart(count, players)
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-md flex-col justify-center p-4">
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-base font-bold text-slate-800">阿瓦隆 · 投票计票器</h2>
        <p className="mt-0.5 text-[10px] text-slate-400">
          记录每次组队投票与任务结果，支持 5-10 人局，数据自动保存
        </p>

        <span className="mb-1 mt-4 block text-[10px] font-medium text-slate-400">玩家人数</span>
        <div className="flex gap-1.5">
          {Array.from({ length: MAX_PLAYERS - MIN_PLAYERS + 1 }, (_, i) => i + MIN_PLAYERS).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setCount(n)}
              className={`flex-1 rounded-md border py-1.5 text-sm font-bold transition-colors ${
                n === count
                  ? 'border-amber-500 bg-amber-500 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-amber-400'
              }`}
            >
              {n}人
            </button>
          ))}
        </div>

        <span className="mb-1 mt-4 block text-[10px] font-medium text-slate-400">玩家名字（可留空）</span>
        <div className="grid grid-cols-2 gap-1.5">
          {Array.from({ length: count }, (_, i) => i + 1).map((n) => (
            <label key={n} className="flex items-center gap-1.5 rounded border border-slate-200 bg-slate-50 px-2 py-1.5">
              <span className="shrink-0 text-[10px] font-bold text-slate-500">{n}号</span>
              <input
                type="text"
                value={names[n] ?? ''}
                maxLength={12}
                placeholder={`玩家${n}`}
                onChange={(e) => setNames((prev) => ({ ...prev, [n]: e.target.value }))}
                className="min-w-0 flex-1 bg-transparent text-[11px] text-slate-700 outline-none placeholder:text-slate-300"
              />
            </label>
          ))}
        </div>

        <div className="mt-4 rounded-md border border-slate-100 bg-slate-50 px-2.5 py-2">
          <p className="text-[9px] leading-relaxed text-slate-400">
            规则提示：组队投票赞成过半即通过，未通过则流票；连续流票 5 次该任务自动失败；
            7 人以上第 4 个任务需 2 张失败票才会失败。
          </p>
        </div>

        <button
          type="button"
          onClick={start}
          className="mt-4 w-full rounded bg-amber-500 py-2 text-[12px] font-bold text-white hover:bg-amber-600"
        >
          开始对局
        </button>
        <div className="mt-1.5 flex gap-1.5">
          {hasCurrent && (
            <button
              type="button"
              onClick={onResume}
              className="flex-1 rounded border border-slate-200 bg-white py-1.5 text-[11px] font-bold text-slate-600 hover:border-amber-400 hover:text-amber-600"
            >
              继续上次对局
            </button>
          )}
          <button
            type="button"
            onClick={onOpenSaves}
            className="flex-1 rounded border border-slate-200 bg-white py-1.5 text-[11px] font-bold text-slate-600 hover:border-amber-400 hover:text-amber-600"
          >
            历史记录
          </button>
        </div>
      </div>
    </div>
  )
}
