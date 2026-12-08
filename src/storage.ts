import type { GameState } from './types/game'
import { MAX_PLAYERS, MIN_PLAYERS } from './types/game'

const CURRENT_KEY = 'avalon-current-v1'
const SAVES_KEY = 'avalon-saves-v1'

export interface SavedGame {
  id: string
  name: string
  savedAt: number
  state: GameState
}

export function loadCurrent(): GameState | null {
  try {
    const raw = localStorage.getItem(CURRENT_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return validateState(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function saveCurrent(state: GameState): void {
  try {
    localStorage.setItem(CURRENT_KEY, JSON.stringify(state))
  } catch {
    // 存储不可用时忽略
  }
}

export function clearCurrent(): void {
  try {
    localStorage.removeItem(CURRENT_KEY)
  } catch {
    // 忽略
  }
}

export function loadSaves(): SavedGame[] {
  try {
    const raw = localStorage.getItem(SAVES_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return (parsed as SavedGame[]).filter((s) => s && validateState(s.state))
  } catch {
    return []
  }
}

function persistSaves(saves: SavedGame[]): void {
  try {
    localStorage.setItem(SAVES_KEY, JSON.stringify(saves))
  } catch {
    // 忽略
  }
}

export function addSave(name: string, state: GameState): SavedGame {
  const saves = loadSaves()
  const saved: SavedGame = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    savedAt: Date.now(),
    state,
  }
  persistSaves([saved, ...saves])
  return saved
}

export function deleteSave(id: string): SavedGame[] {
  const saves = loadSaves().filter((s) => s.id !== id)
  persistSaves(saves)
  return saves
}

export function validateState(value: unknown): value is GameState {
  if (typeof value !== 'object' || value === null) return false
  const s = value as Record<string, unknown>
  if (typeof s.playerCount !== 'number' || s.playerCount < MIN_PLAYERS || s.playerCount > MAX_PLAYERS) {
    return false
  }
  if (!Array.isArray(s.players) || s.players.length !== s.playerCount) return false
  if (!Array.isArray(s.proposals)) return false
  return s.proposals.every((p: unknown) => {
    if (typeof p !== 'object' || p === null) return false
    const r = p as Record<string, unknown>
    return (
      typeof r.id === 'string' &&
      typeof r.round === 'number' &&
      typeof r.leaderId === 'number' &&
      Array.isArray(r.team) &&
      typeof r.votes === 'object' &&
      r.votes !== null &&
      typeof r.rejected === 'boolean'
    )
  })
}

export function exportJson(state: GameState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  a.href = url
  a.download = `阿瓦隆计票-${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export function importJson(file: File): Promise<GameState> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed: unknown = JSON.parse(String(reader.result))
        if (!validateState(parsed)) throw new Error('bad')
        resolve(parsed)
      } catch {
        reject(new Error('文件格式不正确，无法导入'))
      }
    }
    reader.onerror = () => reject(new Error('文件读取失败'))
    reader.readAsText(file)
  })
}

export function defaultSaveName(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `对局 ${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
