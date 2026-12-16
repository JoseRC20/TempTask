export function formatearTiempo(ms) {
  const totalSeg = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(totalSeg / 3600)
  const m = Math.floor((totalSeg % 3600) / 60)
  const s = totalSeg % 60
  const dos = (n) => String(n).padStart(2, '0')
  return `${dos(h)}:${dos(m)}:${dos(s)}`
}
