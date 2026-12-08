import { useState } from 'react'

interface SaveDialogProps {
  open: boolean
  defaultName: string
  onClose: () => void
  onConfirm: (name: string) => void
}

export const SaveDialog = ({ open, defaultName, onClose, onConfirm }: SaveDialogProps) => {
  const [name, setName] = useState(defaultName)

  if (!open) return null

  const confirm = () => {
    onConfirm(name.trim() || defaultName)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4" onClick={onClose}>
      <div
        className="w-full max-w-xs rounded-lg border border-slate-200 bg-white p-3"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="text-[12px] font-bold text-slate-700">保存本局记录</span>
        <input
          type="text"
          value={name}
          autoFocus
          maxLength={40}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') confirm()
          }}
          className="mt-2 w-full rounded border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] text-slate-700 outline-none focus:border-amber-400"
        />
        <div className="mt-2 flex gap-1.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded border border-slate-200 py-1 text-[10px] font-bold text-slate-500 hover:bg-slate-50"
          >
            取消
          </button>
          <button
            type="button"
            onClick={confirm}
            className="flex-1 rounded bg-amber-500 py-1 text-[10px] font-bold text-white hover:bg-amber-600"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  )
}
