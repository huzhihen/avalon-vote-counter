import type { GameState, MissionResult, Role } from '../types/game'
import { ROLES } from '../types/game'
import {
  assassinationResult,
  countVotes,
  merlinIdOf,
  needsAssassination,
  winSide,
} from '../logic/game'

interface VoteTableProps {
  state: GameState
  onDelete: (id: string) => void
  onSetMissionResult: (id: string, result: MissionResult) => void
  onSetIdentity: (playerId: number, role: Role | null) => void
}

export const VoteTable = ({ state, onDelete, onSetMissionResult, onSetIdentity }: VoteTableProps) => {
  const showAssassination = needsAssassination(state) || state.assassination !== undefined
  const assassination = state.assassination
  const aResult = assassinationResult(state)
  const merlinId = merlinIdOf(state)
  const winner = winSide(state)

  const sideDot = (role?: Role) => {
    const r = ROLES.find((x) => x.value === role)
    if (!r) return null
    return (
      <span
        className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${
          r.side === 'good' ? 'bg-emerald-500' : 'bg-rose-500'
        }`}
      />
    )
  }

  return (
    <div id="avalon-table-card" className="rounded-lg border border-slate-200 bg-white p-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-slate-600">
          投票记录表（{state.proposals.length}）
        </span>
        <span className="text-[9px] text-slate-400">橙框 = 出队队员 · 表格可横向滚动</span>
      </div>
      {winner && (
        <div
          className={`mt-1.5 rounded-md border px-2 py-1.5 text-center text-[11px] font-bold ${
            winner === 'good'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          {winner === 'evil'
            ? aResult === 'success'
              ? `最终结果：刺杀 ${assassination?.targetId} 号成功，坏人阵营获胜（梅林 ${merlinId} 号）`
              : '最终结果：坏人阵营获胜（任务失败 3 次）'
            : `最终结果：刺杀 ${assassination?.targetId ?? '?'} 号未中，好人阵营获胜（梅林 ${merlinId ?? '?'} 号）`}
        </div>
      )}
      {!winner && showAssassination && (
        <div className="mt-1.5 rounded-md border border-rose-200 bg-rose-50 px-2 py-1.5 text-center text-[11px] font-bold text-rose-600">
          刺杀阶段：待确认刺杀结果
        </div>
      )}
      {state.proposals.length === 0 ? (
        <p className="py-6 text-center text-[10px] text-slate-400">暂无记录，提交投票后生成表格</p>
      ) : (
        <div className="mt-1.5 overflow-x-auto rounded-md border border-slate-100">
          <table className="w-full min-w-max border-collapse">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 min-w-24 border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-bold text-slate-600">
                  任务 · 组队
                </th>
                {state.proposals.map((r) => (
                  <th
                    key={r.id}
                    className="min-w-14 border border-slate-200 bg-slate-50 px-1.5 py-1 text-[10px] font-bold text-slate-700"
                  >
                    <span className="whitespace-nowrap">
                      任务{r.round} · 第{r.seq}次
                    </span>
                    <button
                      type="button"
                      onClick={() => onDelete(r.id)}
                      className="ml-1 align-middle text-[10px] text-slate-300 hover:text-rose-600"
                      title="删除该记录"
                    >
                      ×
                    </button>
                  </th>
                ))}
                {showAssassination && (
                  <th className="min-w-14 border border-rose-200 bg-rose-50 px-1.5 py-1 text-[10px] font-bold text-rose-600">
                    刺杀
                  </th>
                )}
              </tr>
              <tr>
                <th className="sticky left-0 z-10 border border-slate-200 bg-slate-50 px-2 py-1 text-[9px] font-medium text-slate-400">
                  队长 · 队伍
                </th>
                {state.proposals.map((r) => (
                  <th
                    key={r.id}
                    className="border border-slate-200 bg-slate-50 px-1.5 py-1 text-[9px] font-medium text-slate-500"
                  >
                    <div className="whitespace-nowrap">队长：{r.leaderId}号</div>
                    <div className="whitespace-nowrap text-amber-600">
                      队伍：{r.team.map((t) => `${t}号`).join('、')}
                    </div>
                  </th>
                ))}
                {showAssassination && (
                  <th className="border border-rose-200 bg-rose-50 px-1.5 py-1 text-[9px] font-medium text-slate-500">
                    <div className="whitespace-nowrap">梅林{merlinId !== null ? `${merlinId}号` : '未标'}</div>
                    <div className="whitespace-nowrap">
                      刺{assassination?.targetId != null ? `${assassination.targetId}号` : '未选'}
                    </div>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {state.players.map((p) => (
                <tr key={p.id}>
                  <td className="sticky left-0 z-10 border border-slate-200 bg-white px-2 py-1">
                    <div className="flex items-center gap-1 whitespace-nowrap">
                      <span className="text-[10px] font-bold text-slate-700">
                        {p.id}号 {p.name}
                      </span>
                      {sideDot(p.identity)}
                    </div>
                    <select
                      value={p.identity ?? ''}
                      onChange={(e) => onSetIdentity(p.id, (e.target.value || null) as Role | null)}
                      className="mt-0.5 w-full rounded border border-slate-200 bg-slate-50 px-0.5 py-0.5 text-[9px] text-slate-600 outline-none"
                      title="假设身份"
                    >
                      <option value="">未知</option>
                      {ROLES.map((r) => (
                        <option key={r.value} value={r.value}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  {state.proposals.map((r) => {
                    const v = r.votes[p.id]
                    const inTeam = r.team.includes(p.id)
                    return (
                      <td key={r.id} className="border border-slate-200 bg-white px-1 py-0.5 text-center">
                        {v === undefined ? (
                          <span className="text-[10px] text-slate-300">—</span>
                        ) : inTeam ? (
                          <span
                            className={`inline-flex h-5 min-w-5 items-center justify-center rounded border-2 border-amber-400 bg-amber-50 px-0.5 text-[11px] font-bold ${
                              v === 'approve' ? 'text-emerald-600' : 'text-rose-600'
                            }`}
                          >
                            {v === 'approve' ? '✓' : '✗'}
                          </span>
                        ) : (
                          <span
                            className={`text-[11px] font-bold ${
                              v === 'approve' ? 'text-emerald-600' : 'text-rose-600'
                            }`}
                          >
                            {v === 'approve' ? '✓' : '✗'}
                          </span>
                        )}
                      </td>
                    )
                  })}
                  {showAssassination && (
                    <td className="border border-rose-100 bg-white px-1 py-0.5 text-center">
                      {p.id === merlinId ? (
                        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded border-2 border-amber-400 bg-amber-50 px-0.5 text-[11px] font-bold text-amber-700">
                          梅
                        </span>
                      ) : p.id === assassination?.targetId ? (
                        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded border-2 border-rose-400 bg-rose-50 px-0.5 text-[11px] font-bold text-rose-600">
                          ✗
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-300">—</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
              <tr>
                <td className="sticky left-0 z-10 border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-bold text-slate-600">
                  结果
                </td>
                {state.proposals.map((r) => {
                  const { approve, reject } = countVotes(r)
                  return (
                    <td key={r.id} className="border border-slate-200 bg-slate-50 px-1 py-1 text-center">
                      <span className="block text-[9px] text-slate-400">
                        ✓{approve} ✗{reject}
                      </span>
                      {r.rejected ? (
                        r.autoFail ? (
                          <span className="text-[9px] font-bold text-rose-600">5连流票·失败</span>
                        ) : (
                          <span className="text-[9px] font-bold text-yellow-600">流票</span>
                        )
                      ) : r.missionResult ? (
                        <span
                          className={`text-[9px] font-bold ${
                            r.missionResult === 'success' ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          通过·{r.missionResult === 'success' ? '成功' : '失败'}
                        </span>
                      ) : (
                        <span className="flex justify-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => onSetMissionResult(r.id, 'success')}
                            className="rounded bg-emerald-500 px-1 py-0.5 text-[8px] font-bold text-white hover:bg-emerald-600"
                          >
                            成功
                          </button>
                          <button
                            type="button"
                            onClick={() => onSetMissionResult(r.id, 'fail')}
                            className="rounded bg-rose-500 px-1 py-0.5 text-[8px] font-bold text-white hover:bg-rose-600"
                          >
                            失败
                          </button>
                        </span>
                      )}
                    </td>
                  )
                })}
                {showAssassination && (
                  <td className="border border-rose-200 bg-rose-50 px-1 py-1 text-center">
                    {aResult === null ? (
                      <span className="text-[9px] text-slate-400">待确认</span>
                    ) : (
                      <span
                        className={`text-[9px] font-bold ${
                          aResult === 'success' ? 'text-rose-600' : 'text-emerald-600'
                        }`}
                      >
                        {aResult === 'success' ? '刺中·坏人胜' : '未中·好人胜'}
                      </span>
                    )}
                  </td>
                )}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
