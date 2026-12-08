import { useRef } from 'react'

interface HeaderProps {
  inGame: boolean
  onNewGame: () => void
  onSaveClick: () => void
  onOpenSaves: () => void
  onExport: () => void
  onExportImage: () => void
  onImport: (file: File) => void
}

export const Header = ({
  inGame,
  onNewGame,
  onSaveClick,
  onOpenSaves,
  onExport,
  onExportImage,
  onImport,
}: HeaderProps) => {
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) onImport(file)
    e.target.value = ''
  }

  const btn =
    'rounded border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-slate-600 hover:border-amber-400 hover:text-amber-600'

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-2">
        <div className="flex items-baseline gap-2">
          <h1 className="text-sm font-bold text-slate-800">阿瓦隆计票器</h1>
          <span className="hidden text-[10px] text-slate-400 sm:inline">组队投票 · 任务记录</span>
        </div>
        {inGame && (
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={onNewGame} className={btn}>
              新对局
            </button>
            <button
              type="button"
              onClick={onSaveClick}
              className="rounded bg-amber-500 px-2 py-1 text-[10px] font-bold text-white hover:bg-amber-600"
            >
              保存
            </button>
            <button type="button" onClick={onOpenSaves} className={btn}>
              记录
            </button>
            <button
              type="button"
              onClick={onExportImage}
              className="rounded border border-amber-300 bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700 hover:border-amber-400 hover:bg-amber-100"
            >
              导出图片
            </button>
            <button type="button" onClick={onExport} className={btn}>
              导出JSON
            </button>
            <button type="button" onClick={() => fileRef.current?.click()} className={btn}>
              导入
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={handleFile}
            />
          </div>
        )}
      </div>
    </header>
  )
}
