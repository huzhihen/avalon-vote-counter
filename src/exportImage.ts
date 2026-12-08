export async function exportTableImage(): Promise<void> {
  const node = document.getElementById('avalon-table-card')
  if (!node) throw new Error('没有可导出的表格')
  const scroller = node.querySelector<HTMLElement>('.overflow-x-auto')
  const prevOverflow = scroller?.style.overflowX ?? ''
  if (scroller) scroller.style.overflowX = 'visible'
  try {
    const { toPng } = await import('html-to-image')
    const dataUrl = await toPng(node, { pixelRatio: 2, backgroundColor: '#ffffff' })
    const a = document.createElement('a')
    const d = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    a.href = dataUrl
    a.download = `阿瓦隆计票-${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.png`
    a.click()
  } finally {
    if (scroller) scroller.style.overflowX = prevOverflow
  }
}
