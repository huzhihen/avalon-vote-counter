import type {
  GameState,
  MissionResult,
  ProposalRecord,
  Role,
  VoteChoice,
  WinSide,
} from '../types/game'
import { MAX_REJECTIONS, MISSION_SIZES, TOTAL_MISSIONS, WIN_MISSIONS } from '../types/game'

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function initialState(): GameState {
  return { version: 1, playerCount: 0, players: [], proposals: [] }
}

export function missionResultForRound(state: GameState, round: number): MissionResult | null {
  const records = state.proposals.filter((p) => p.round === round)
  if (records.some((p) => p.autoFail)) return 'fail'
  const decided = records.find(
    (p): p is ProposalRecord & { missionResult: MissionResult } => p.missionResult !== undefined,
  )
  return decided ? decided.missionResult : null
}

export function currentRound(state: GameState): number {
  for (let round = 1; round <= TOTAL_MISSIONS; round++) {
    if (missionResultForRound(state, round) === null) return round
  }
  return TOTAL_MISSIONS + 1
}

export function rejectionStreak(state: GameState): number {
  let streak = 0
  for (let i = state.proposals.length - 1; i >= 0; i--) {
    const p = state.proposals[i]
    if (p.autoFail) return 0
    if (p.rejected) {
      streak += 1
      continue
    }
    return streak
  }
  return streak
}

export function missionCounts(state: GameState): { success: number; fail: number } {
  let success = 0
  let fail = 0
  for (let round = 1; round <= TOTAL_MISSIONS; round++) {
    const result = missionResultForRound(state, round)
    if (result === 'success') success += 1
    else if (result === 'fail') fail += 1
  }
  return { success, fail }
}

export function needsAssassination(state: GameState): boolean {
  const { success, fail } = missionCounts(state)
  return success >= WIN_MISSIONS && fail < WIN_MISSIONS
}

export function merlinIdOf(state: GameState): number | null {
  const assassination = state.assassination
  if (assassination && assassination.merlinId !== null) return assassination.merlinId
  const tagged = state.players.find((p) => p.identity === 'merlin')
  return tagged ? tagged.id : null
}

export function assassinationResult(state: GameState): 'success' | 'fail' | null {
  const assassination = state.assassination
  const merlinId = merlinIdOf(state)
  if (!assassination || !assassination.confirmed) return null
  if (assassination.targetId === null || merlinId === null) return null
  return assassination.targetId === merlinId ? 'success' : 'fail'
}

export function winSide(state: GameState): WinSide | null {
  const { success, fail } = missionCounts(state)
  if (fail >= WIN_MISSIONS) return 'evil'
  if (success >= WIN_MISSIONS) {
    const result = assassinationResult(state)
    if (result === null) return null
    return result === 'success' ? 'evil' : 'good'
  }
  return null
}

export function nextLeaderId(state: GameState): number {
  const last = state.proposals[state.proposals.length - 1]
  return last ? (last.leaderId % state.playerCount) + 1 : 1
}

export function teamSize(state: GameState, round: number): number {
  return MISSION_SIZES[state.playerCount][round - 1]
}

export function pendingMissionResult(state: GameState): ProposalRecord | null {
  const last = state.proposals[state.proposals.length - 1]
  if (!last || last.rejected || last.missionResult !== undefined) return null
  if (last.round !== currentRound(state)) return null
  return last
}

export function countVotes(record: ProposalRecord): { approve: number; reject: number } {
  let approve = 0
  let reject = 0
  for (const v of Object.values(record.votes)) {
    if (v === 'approve') approve += 1
    else if (v === 'reject') reject += 1
  }
  return { approve, reject }
}

export type GameAction =
  | { type: 'SETUP'; playerCount: number; players: GameState['players'] }
  | {
      type: 'ADD_PROPOSAL'
      id: string
      createdAt: number
      leaderId: number
      team: number[]
      votes: Record<number, VoteChoice>
    }
  | { type: 'SET_MISSION_RESULT'; proposalId: string; result: MissionResult }
  | { type: 'DELETE_PROPOSAL'; proposalId: string }
  | { type: 'SET_IDENTITY'; playerId: number; role: Role | null }
  | { type: 'SET_MERLIN'; playerId: number }
  | { type: 'SET_ASSASSIN_TARGET'; playerId: number }
  | { type: 'CONFIRM_ASSASSINATION' }
  | { type: 'UNDO_ASSASSINATION' }
  | { type: 'RESET' }
  | { type: 'LOAD'; state: GameState }

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'SETUP':
      return { version: 1, playerCount: action.playerCount, players: action.players, proposals: [] }
    case 'ADD_PROPOSAL': {
      if (state.playerCount === 0) return state
      if (pendingMissionResult(state) !== null) return state
      if (winSide(state) !== null || needsAssassination(state)) return state
      if (currentRound(state) > TOTAL_MISSIONS) return state
      const round = currentRound(state)
      let approve = 0
      let reject = 0
      for (const v of Object.values(action.votes)) {
        if (v === 'approve') approve += 1
        else if (v === 'reject') reject += 1
      }
      const isRejected = approve <= reject
      const streak = isRejected ? rejectionStreak(state) + 1 : 0
      const autoFail = streak >= MAX_REJECTIONS
      const record: ProposalRecord = {
        id: action.id,
        round,
        seq: state.proposals.filter((p) => p.round === round).length + 1,
        leaderId: action.leaderId,
        team: action.team,
        votes: action.votes,
        rejected: isRejected,
        autoFail: autoFail || undefined,
        missionResult: autoFail ? 'fail' : undefined,
        createdAt: action.createdAt,
      }
      return { ...state, proposals: [...state.proposals, record] }
    }
    case 'SET_MISSION_RESULT':
      return {
        ...state,
        proposals: state.proposals.map((p) =>
          p.id === action.proposalId ? { ...p, missionResult: action.result } : p,
        ),
      }
    case 'DELETE_PROPOSAL':
      return { ...state, proposals: state.proposals.filter((p) => p.id !== action.proposalId) }
    case 'SET_IDENTITY':
      return {
        ...state,
        players: state.players.map((p) =>
          p.id === action.playerId ? { ...p, identity: action.role ?? undefined } : p,
        ),
      }
    case 'SET_MERLIN':
      if (!needsAssassination(state)) return state
      return {
        ...state,
        assassination: {
          merlinId: action.playerId,
          targetId: state.assassination?.targetId ?? null,
          confirmed: false,
        },
      }
    case 'SET_ASSASSIN_TARGET':
      if (!needsAssassination(state)) return state
      return {
        ...state,
        assassination: {
          merlinId: state.assassination?.merlinId ?? null,
          targetId: action.playerId,
          confirmed: false,
        },
      }
    case 'CONFIRM_ASSASSINATION': {
      if (!needsAssassination(state)) return state
      const assassination = state.assassination
      if (!assassination || assassination.targetId === null || merlinIdOf(state) === null) {
        return state
      }
      return { ...state, assassination: { ...assassination, confirmed: true } }
    }
    case 'UNDO_ASSASSINATION':
      if (!state.assassination) return state
      return { ...state, assassination: { ...state.assassination, confirmed: false } }
    case 'RESET':
      return initialState()
    case 'LOAD':
      return action.state
  }
}
