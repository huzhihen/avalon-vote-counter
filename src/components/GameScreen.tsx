import { useState } from 'react'
import type { GameAction } from '../logic/game'
import {
  assassinationResult,
  currentRound,
  merlinIdOf,
  needsAssassination,
  newId,
  nextLeaderId,
  pendingMissionResult,
  rejectionStreak,
  teamSize,
  winSide,
} from '../logic/game'
import type { GameState, VoteChoice } from '../types/game'
import { MAX_REJECTIONS } from '../types/game'
import { MissionTracker } from './MissionTracker'
import { NumberPicker } from './NumberPicker'
import { VotePanel } from './VotePanel'
import { VoteTable } from './VoteTable'

interface GameScreenProps {
  state: GameState
  dispatch: React.Dispatch<GameAction>
  onNewGame: () => void
  onSaveClick: () => void
}

export const GameScreen = ({ state, dispatch, onNewGame, onSaveClick }: GameScreenProps) => {
  const [leaderPick, setLeaderPick] = useState<{ seq: number; id: number } | null>(null)
  const [team, setTeam] = useState<number[]>([])

  const round = currentRound(state)
  const winner = winSide(state)
  const assassinPhase = needsAssassination(state) && winner === null
  const pending = pendingMissionResult(state)
  const streak = rejectionStreak(state)
  const seq = state.proposals.filter((p) => p.round === round).length + 1
  const size = teamSize(state, round)
  const aResult = assassinationResult(state)
  const merlinId = merlinIdOf(state)
  const leaderId =
    leaderPick !== null && leaderPick.seq === state.proposals.length ? leaderPick.id : null

  const handleSubmitVotes = (votes: Record<number, VoteChoice>) => {
    dispatch({
      type: 'ADD_PROPOSAL',
      id: newId(),
      createdAt: Date.now(),
      leaderId: leaderId ?? nextLeaderId(state),
      team,
      votes,
    })
    setTeam([])
  }

  const handleDelete = (id: string) => {
    if (!window.confirm('删除这条投票记录？后续状态会重新计算。')) return
    dispatch({ type: 'DELETE_PROPOSAL', proposalId: id })
  }

  return (
    <div className="mx-auto max-w-5xl space-y-3 p-4">
      <MissionTracker state={state} />

      {winner ? (
        <div
          className={`rounded-lg border p-4 text-center ${
            winner === 'good' ? 'border-emerald-200 bg-emerald-50' : 'border-rose-200 bg-rose-50'
          }`}
        >
          <p
            className={`text-sm font-bold ${
              winner === 'good' ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            {winner === 'evil'
              ? aResult === 'success'
                ? `刺杀 ${state.assassination?.targetId} 号成功，正中梅林！坏人阵营获胜`
                : '任务失败 3 次，坏人阵营获胜！'
              : `刺杀 ${state.assassination?.targetId ?? '?'} 号未中，好人阵营获胜（梅林是 ${merlinId ?? '?'} 号）`}
          </p>
          <p className="mt-1 text-[10px] text-slate-500">
            共 {state.proposals.length} 次组队投票 · 可点击右上角「导出图片」保存本局表格
          </p>
          <div className="mt-2 flex justify-center gap-1.5">
            <button
              type="button"
              onClick={onNewGame}
              className="rounded bg-amber-500 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-amber-600"
            >
              再来一局
            </button>
            <button
              type="button"
              onClick={onSaveClick}
              className="rounded border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-600 hover:border-amber-400 hover:text-amber-600"
            >
              保存记录
            </button>
            {aResult !== null && (
              <button
                type="button"
                onClick={() => dispatch({ type: 'UNDO_ASSASSINATION' })}
                className="rounded border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-500 hover:border-rose-300 hover:text-rose-600"
              >
                撤销刺杀
              </button>
            )}
          </div>
        </div>
      ) : assassinPhase ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-3">
          <p className="text-[12px] font-bold text-rose-700">刺杀阶段：好人已完成 3 个任务！</p>
          <p className="mt-0.5 text-[10px] text-slate-500">
            坏人有一次刺杀梅林的机会——先标出真正的梅林，再选择刺杀对象。
          </p>
          <div className="mt-2 space-y-1.5">
            <NumberPicker
              players={state.players}
              value={merlinId !== null ? [merlinId] : []}
              onChange={(v) => v.length > 0 && dispatch({ type: 'SET_MERLIN', playerId: v[0] })}
              mode="single"
              label="第一步：标出梅林（真正的梅林是几号）"
            />
            <NumberPicker
              players={state.players}
              value={
                state.assassination?.targetId != null ? [state.assassination.targetId] : []
              }
              onChange={(v) =>
                v.length > 0 && dispatch({ type: 'SET_ASSASSIN_TARGET', playerId: v[0] })
              }
              mode="single"
              label="第二步：刺杀几号"
            />
            {state.assassination?.targetId != null && merlinId !== null && aResult === null && (
              <p
                className={`rounded-md px-2 py-1 text-center text-[10px] font-bold ${
                  state.assassination.targetId === merlinId
                    ? 'bg-rose-50 text-rose-600'
                    : 'bg-emerald-50 text-emerald-600'
                }`}
              >
                将刺杀 {state.assassination.targetId} 号 ——{' '}
                {state.assassination.targetId === merlinId ? '刺中梅林，坏人胜' : '未刺中，好人胜'}
              </p>
            )}
            <button
              type="button"
              disabled={state.assassination?.targetId == null || merlinId === null}
              onClick={() => dispatch({ type: 'CONFIRM_ASSASSINATION' })}
              className="w-full rounded bg-rose-500 py-1.5 text-[11px] font-bold text-white hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              确认刺杀（判定最终胜负）
            </button>
          </div>
        </div>
      ) : pending ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
          <p className="text-[12px] font-bold text-emerald-700">任务{round} 组队已通过，队伍出任务！</p>
          <p className="mt-0.5 text-[10px] text-slate-500">
            队长 {pending.leaderId}号 · 队伍 {pending.team.map((t) => `${t}号`).join('、')}
          </p>
          {round === 4 && state.playerCount >= 7 && (
            <p className="mt-0.5 text-[9px] font-bold text-amber-600">
              注意：本任务需 2 张失败票才会失败
            </p>
          )}
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() =>
                dispatch({ type: 'SET_MISSION_RESULT', proposalId: pending.id, result: 'success' })
              }
              className="flex-1 rounded bg-emerald-500 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-600"
            >
              任务成功
            </button>
            <button
              type="button"
              onClick={() =>
                dispatch({ type: 'SET_MISSION_RESULT', proposalId: pending.id, result: 'fail' })
              }
              className="flex-1 rounded bg-rose-500 py-1.5 text-[11px] font-bold text-white hover:bg-rose-600"
            >
              任务失败
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="rounded-lg border border-slate-200 bg-white p-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-600">
                任务{round} · 第{seq}次组队
              </span>
              <span className="text-[10px] text-slate-400">
                队伍需 <b className="text-amber-600">{size}</b> 人
              </span>
            </div>
            <div className="mt-1.5 space-y-1.5">
              <NumberPicker
                players={state.players}
                value={leaderId !== null ? [leaderId] : [nextLeaderId(state)]}
                onChange={(v) =>
                  setLeaderPick(v.length > 0 ? { seq: state.proposals.length, id: v[0] } : null)
                }
                mode="single"
                label={`队长（默认顺位 ${nextLeaderId(state)}号）`}
              />
              <NumberPicker
                players={state.players}
                value={team}
                onChange={setTeam}
                mode="multi"
                label="出征队伍（可多选）"
              />
              <p className={`text-[9px] ${team.length === size ? 'text-emerald-600' : 'text-rose-500'}`}>
                已选 {team.length} 人{team.length !== size ? `，应为 ${size} 人` : '，人数正确'}
              </p>
              {round === 4 && state.playerCount >= 7 && (
                <p className="text-[9px] text-slate-400">提示：7 人以上第 4 任务需 2 张失败票才会失败</p>
              )}
            </div>
          </div>

          {streak > 0 && (
            <div
              className={`rounded-lg border px-2.5 py-1.5 text-[10px] font-bold ${
                streak >= MAX_REJECTIONS - 1
                  ? 'border-rose-200 bg-rose-50 text-rose-600'
                  : 'border-amber-200 bg-amber-50 text-amber-700'
              }`}
            >
              已连续流票 {streak} / {MAX_REJECTIONS} 次组队
              {streak >= MAX_REJECTIONS - 1
                ? '，再流票一次任务将自动失败！'
                : '，连续 5 次流票将导致任务自动失败'}
            </div>
          )}

          <VotePanel players={state.players} teamReady={team.length > 0} onSubmit={handleSubmitVotes} />
        </>
      )}

      <VoteTable
        state={state}
        onDelete={handleDelete}
        onSetMissionResult={(id, result) =>
          dispatch({ type: 'SET_MISSION_RESULT', proposalId: id, result })
        }
        onSetIdentity={(playerId, role) => dispatch({ type: 'SET_IDENTITY', playerId, role })}
      />
    </div>
  )
}
