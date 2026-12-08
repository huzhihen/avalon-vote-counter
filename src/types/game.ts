export type VoteChoice = 'approve' | 'reject'
export type MissionResult = 'success' | 'fail'
export type WinSide = 'good' | 'evil'

export type Role =
  | 'merlin'
  | 'percival'
  | 'loyal'
  | 'morgana'
  | 'assassin'
  | 'mordred'
  | 'oberon'
  | 'minion'

export const ROLES: { value: Role; label: string; side: WinSide }[] = [
  { value: 'merlin', label: '梅林', side: 'good' },
  { value: 'percival', label: '派西维尔', side: 'good' },
  { value: 'loyal', label: '忠臣', side: 'good' },
  { value: 'morgana', label: '莫甘娜', side: 'evil' },
  { value: 'assassin', label: '刺客', side: 'evil' },
  { value: 'mordred', label: '莫德雷德', side: 'evil' },
  { value: 'oberon', label: '奥伯伦', side: 'evil' },
  { value: 'minion', label: '爪牙', side: 'evil' },
]

export interface Player {
  id: number
  name: string
  identity?: Role
}

export interface Assassination {
  merlinId: number | null
  targetId: number | null
  confirmed: boolean
}

export interface ProposalRecord {
  id: string
  round: number
  seq: number
  leaderId: number
  team: number[]
  votes: Record<number, VoteChoice>
  rejected: boolean
  autoFail?: boolean
  missionResult?: MissionResult
  createdAt: number
}

export interface GameState {
  version: 1
  playerCount: number
  players: Player[]
  proposals: ProposalRecord[]
  assassination?: Assassination
}

export const MIN_PLAYERS = 5
export const MAX_PLAYERS = 10
export const TOTAL_MISSIONS = 5
export const MAX_REJECTIONS = 5
export const WIN_MISSIONS = 3

export const MISSION_SIZES: Record<number, number[]> = {
  5: [2, 3, 2, 3, 3],
  6: [2, 3, 4, 3, 4],
  7: [2, 3, 3, 4, 4],
  8: [3, 4, 4, 5, 5],
  9: [3, 4, 4, 5, 5],
  10: [3, 4, 4, 5, 5],
}

export const MISSION_NAMES = ['任务一', '任务二', '任务三', '任务四', '任务五'] as const
