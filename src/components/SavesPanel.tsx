import { useState } from 'react'
import type { SavedGame } from '../storage'
import { deleteSave, loadSaves } from '../storage'

interface SavesPanelProps {
  onClose: () => void
  onLoad: (saved: SavedGame) => void
}

export const SavesPanel = ({ onClose, onLoad }: SavesPanelProps) => {
  const [saves, setSaves] = useState<SavedGame[]>(() => loadSaves())

  const handleDelete = (id: string) => {
    if (!window.confirm('删除这条记录？')) return
    setSaves(deleteSave(id))
  }

  const fmt = (t: number) => {
    const d = new Date(t)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-bold text-slate-700">已保存记录</span>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600">
            ×
          </button>
        </div>
        <div className="mt-2 max-h-80 space-y-1.5 overflow-y-auto">
          {saves.length === 0 ? (
            <p className="py-6 text-center text-[10px] text-slate-400">暂无保存记录</p>
          ) : (
            saves.map((s) => (
              <div key={s.id} className="rounded border border-slate-200 bg-slate-50 px-2 py-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[11px] font-bold text-slate-700">{s.name}</span>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => onLoad(s)}
                      className="rounded bg-amber-500 px-1.5 py-0.5 text-[9px] font-bold text-white hover:bg-amber-600"
                    >
                      读取
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(s.id)}
                      className="rounded border border-slate-300 px-1.5 py-0.5 text-[9px] font-bold text-slate-500 hover:border-rose-300 hover:text-rose-600"
                    >
                      删除
                    </button>
                  </div>
                </div>
                <p className="mt-0.5 text-[9px] text-slate-400">
                  {s.state.playerCount}人局 · {s.state.proposals.length}条投票 · {fmt(s.savedAt)}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
