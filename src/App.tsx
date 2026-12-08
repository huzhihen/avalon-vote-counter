import { useEffect, useReducer, useState } from 'react'
import { GameScreen } from './components/GameScreen'
import { Header } from './components/Header'
import { SaveDialog } from './components/SaveDialog'
import { SavesPanel } from './components/SavesPanel'
import { SetupScreen } from './components/SetupScreen'
import { exportTableImage } from './exportImage'
import { gameReducer, initialState } from './logic/game'
import type { Player } from './types/game'
import {
  addSave,
  clearCurrent,
  defaultSaveName,
  exportJson,
  importJson,
  loadCurrent,
  saveCurrent,
} from './storage'
import type { SavedGame } from './storage'

type Screen = 'setup' | 'game'

export default function App() {
  const [screen, setScreen] = useState<Screen>(() => (loadCurrent() ? 'game' : 'setup'))
  const [state, dispatch] = useReducer(gameReducer, undefined, () => loadCurrent() ?? initialState())
  const [savesOpen, setSavesOpen] = useState(false)
  const [saveDialogOpen, setSaveDialogOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    if (state.playerCount > 0) saveCurrent(state)
    else clearCurrent()
  }, [state])

  const showToast = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(null), 2000)
  }

  const handleStart = (playerCount: number, players: Player[]) => {
    dispatch({ type: 'SETUP', playerCount, players })
    setScreen('game')
  }

  const handleNewGame = () => {
    if (state.playerCount > 0 && !window.confirm('开始新对局？当前记录将清空（可先保存）。')) {
      return
    }
    dispatch({ type: 'RESET' })
    setScreen('setup')
  }

  const handleSave = (name: string) => {
    addSave(name.trim() || defaultSaveName(), state)
    showToast('已保存记录')
  }

  const handleExport = () => {
    exportJson(state)
    showToast('已导出 JSON 文件')
  }

  const handleExportImage = async () => {
    try {
      await exportTableImage()
      showToast('已导出图片')
    } catch (e) {
      showToast(e instanceof Error ? e.message : '导出失败')
    }
  }

  const handleImport = async (file: File) => {
    try {
      const imported = await importJson(file)
      dispatch({ type: 'LOAD', state: imported })
      setScreen('game')
      showToast('导入成功')
    } catch (e) {
      showToast(e instanceof Error ? e.message : '导入失败')
    }
  }

  const handleLoadSave = (saved: SavedGame) => {
    dispatch({ type: 'LOAD', state: saved.state })
    setSavesOpen(false)
    setScreen('game')
    showToast(`已读取「${saved.name}」`)
  }

  return (
    <>
      <Header
        inGame={screen === 'game'}
        onNewGame={handleNewGame}
        onSaveClick={() => setSaveDialogOpen(true)}
        onOpenSaves={() => setSavesOpen(true)}
        onExport={handleExport}
        onExportImage={handleExportImage}
        onImport={handleImport}
      />
      {screen === 'setup' ? (
        <SetupScreen
          hasCurrent={state.playerCount > 0}
          onStart={handleStart}
          onResume={() => setScreen('game')}
          onOpenSaves={() => setSavesOpen(true)}
        />
      ) : (
        <GameScreen
          state={state}
          dispatch={dispatch}
          onNewGame={handleNewGame}
          onSaveClick={() => setSaveDialogOpen(true)}
        />
      )}
      <SaveDialog
        open={saveDialogOpen}
        defaultName={defaultSaveName()}
        onClose={() => setSaveDialogOpen(false)}
        onConfirm={handleSave}
      />
      {savesOpen && <SavesPanel onClose={() => setSavesOpen(false)} onLoad={handleLoadSave} />}
      {toast && (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded bg-slate-800 px-3 py-1.5 text-[11px] font-bold text-white shadow-lg">
          {toast}
        </div>
      )}
    </>
  )
}
