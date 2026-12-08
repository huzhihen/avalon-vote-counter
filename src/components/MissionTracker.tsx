import type { GameState } from '../types/game'
import { MISSION_SIZES, TOTAL_MISSIONS } from '../types/game'
import { currentRound, missionResultForRound, needsAssassination, winSide } from '../logic/game'

export const MissionTracker = ({ state }: { state: GameState }) => {
  const round = currentRound(state)
  const winner = winSide(state)
  const assassinPhase = needsAssassination(state) && winner === null
  let success = 0
  let fail = 0
  for (let r = 1; r <= TOTAL_MISSIONS; r++) {
    const result = missionResultForRound(state, r)
    if (result === 'success') success += 1
    else if (result === 'fail') fail += 1
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-slate-600">任务进度</span>
        <span className="text-[11px] text-slate-500">
          成功 <b className="text-emerald-600">{success}</b> · 失败 <b className="text-rose-600">{fail}</b>
        </span>
      </div>
      <div className="mt-2 flex gap-2">
        {Array.from({ length: TOTAL_MISSIONS }, (_, i) => {
          const r = i + 1
          const result = missionResultForRound(state, r)
          const isCurrent = r === round && !winner && !assassinPhase
          let cls = 'border-slate-200 bg-white text-slate-400'
          if (result === 'success') cls = 'border-emerald-500 bg-emerald-500 text-white'
          if (result === 'fail') cls = 'border-rose-500 bg-rose-500 text-white'
          if (isCurrent) cls = 'border-amber-500 bg-amber-50 text-amber-600'
          return (
            <div key={r} className="flex-1">
              <div className={`flex h-10 items-center justify-center rounded-md border text-sm font-bold ${cls}`}>
                {result === 'success' ? '✓' : result === 'fail' ? '✗' : r}
              </div>
              <span className="mt-1 block text-center text-[9px] text-slate-400">
                {MISSION_SIZES[state.playerCount][i]}人
              </span>
            </div>
          )
        })}
      </div>
      {winner && (
        <div
          className={`mt-2 rounded-md px-2 py-1.5 text-center text-[11px] font-bold text-white ${
            winner === 'good' ? 'bg-emerald-500' : 'bg-rose-500'
          }`}
        >
          {winner === 'good' ? '好人阵营获胜！' : '坏人阵营获胜！'}
        </div>
      )}
      {assassinPhase && (
        <div className="mt-2 rounded-md border border-rose-200 bg-rose-50 px-2 py-1.5 text-center text-[11px] font-bold text-rose-600">
          刺杀阶段：坏人正在刺杀梅林
        </div>
      )}
    </div>
  )
}
