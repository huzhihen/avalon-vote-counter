import { useEffect, useState } from 'react'
import type { Player, VoteChoice } from '../types/game'

interface VotePanelProps {
  players: Player[]
  teamReady: boolean
  onSubmit: (votes: Record<number, VoteChoice>) => void
}

export const VotePanel = ({ players, teamReady, onSubmit }: VotePanelProps) => {
  const [votes, setVotes] = useState<Partial<Record<number, VoteChoice>>>({})
  const approve = Object.values(votes).filter((v) => v === 'approve').length
  const reject = Object.values(votes).filter((v) => v === 'reject').length
  const missing = players.length - approve - reject
  const canSubmit = missing === 0 && teamReady
  const wouldPass = approve > reject

  const setOne = (pid: number, choice: VoteChoice) => {
    setVotes((prev) => {
      if (prev[pid] === choice) {
        const next = { ...prev }
        delete next[pid]
        return next
      }
      return { ...prev, [pid]: choice }
    })
  }

  const setAll = (choice: VoteChoice) => {
    const next: Record<number, VoteChoice> = {}
    for (const p of players) next[p.id] = choice
    setVotes(next)
  }

  const submit = () => {
    if (!canSubmit) return
    onSubmit(votes as Record<number, VoteChoice>)
    setVotes({})
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName || '').toUpperCase()
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === 'Enter') {
        e.preventDefault()
        submit()
        return
      }
      const idx = e.key >= '1' && e.key <= '9' ? Number(e.key) - 1 : e.key === '0' ? 9 : -1
      if (idx < 0 || idx >= players.length) return
      const pid = players[idx].id
      setVotes((prev) => {
        const cur = prev[pid]
        if (cur === 'approve') return { ...prev, [pid]: 'reject' }
        if (cur === 'reject') {
          const next = { ...prev }
          delete next[pid]
          return next
        }
        return { ...prev, [pid]: 'approve' }
      })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-slate-600">组队投票（全员表决）</span>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setAll('approve')}
            className="rounded border border-emerald-300 px-1.5 py-0.5 text-[9px] font-bold text-emerald-600 hover:bg-emerald-50"
          >
            全部赞成
          </button>
          <button
            type="button"
            onClick={() => setAll('reject')}
            className="rounded border border-rose-300 px-1.5 py-0.5 text-[9px] font-bold text-rose-600 hover:bg-rose-50"
          >
            全部反对
          </button>
          <button
            type="button"
            onClick={() => setVotes({})}
            className="rounded border border-slate-300 px-1.5 py-0.5 text-[9px] font-bold text-slate-500 hover:bg-slate-50"
          >
            清空
          </button>
        </div>
      </div>

      <div className="mt-1.5 space-y-1">
        {players.map((p) => {
          const v = votes[p.id]
          return (
            <div
              key={p.id}
              className="flex items-center gap-1.5 rounded border border-slate-100 bg-slate-50/50 px-2 py-1"
            >
              <span className="w-5 shrink-0 text-[11px] font-bold text-slate-500">{p.id}</span>
              <span className="min-w-0 flex-1 truncate text-[11px] text-slate-700">{p.name}</span>
              <button
                type="button"
                onClick={() => setOne(p.id, 'approve')}
                className={`rounded px-2 py-0.5 text-[10px] font-bold transition-colors ${
                  v === 'approve'
                    ? 'bg-emerald-500 text-white'
                    : 'border border-slate-200 text-slate-400 hover:border-emerald-400 hover:text-emerald-600'
                }`}
              >
                赞成
              </button>
              <button
                type="button"
                onClick={() => setOne(p.id, 'reject')}
                className={`rounded px-2 py-0.5 text-[10px] font-bold transition-colors ${
                  v === 'reject'
                    ? 'bg-rose-500 text-white'
                    : 'border border-slate-200 text-slate-400 hover:border-rose-400 hover:text-rose-600'
                }`}
              >
                反对
              </button>
            </div>
          )
        })}
      </div>

      <div className="mt-2 flex items-center justify-between rounded-md bg-slate-50 px-2 py-1.5">
        <span className="text-[11px] text-slate-600">
          赞成 <b className="text-emerald-600">{approve}</b> · 反对{' '}
          <b className="text-rose-600">{reject}</b> · 未投 <b className="text-slate-400">{missing}</b>
        </span>
        <span className="text-[10px] text-slate-400">
          {canSubmit ? (
            wouldPass ? (
              <b className="text-emerald-600">赞成过半，组队通过</b>
            ) : (
              <b className="text-yellow-600">赞成未过半，组队流票</b>
            )
          ) : !teamReady ? (
            '请先选择出征队伍'
          ) : (
            `数字键 1-${players.length} 切换投票，Enter 提交`
          )}
        </span>
      </div>

      <button
        type="button"
        disabled={!canSubmit}
        onClick={submit}
        className="mt-2 w-full rounded bg-amber-500 py-1.5 text-[11px] font-bold text-white hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-40"
      >
        提交计票
      </button>
    </div>
  )
}
