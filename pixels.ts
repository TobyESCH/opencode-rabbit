export type Run = { text: string; fg?: string; bg?: string }

// Pack two square pixels into one terminal cell, retaining transparent areas.
export function halfBlocks(frame: string[], palette: (string | null)[]): Run[][] {
  const rows: Run[][] = []
  for (let y = 0; y < frame.length; y += 2) {
    const runs: Run[] = []
    for (let x = 0; x < frame[y].length; x++) {
      const top = palette[parseInt(frame[y][x], 16)] ?? undefined
      const bottom = palette[parseInt(frame[y + 1]?.[x] ?? "0", 16)] ?? undefined
      const cell: Run = top
        ? { text: "▀", fg: top, bg: bottom }
        : bottom
          ? { text: "▄", fg: bottom }
          : { text: " " }
      const last = runs[runs.length - 1]
      if (last && last.fg === cell.fg && last.bg === cell.bg) last.text += cell.text
      else runs.push(cell)
    }
    rows.push(runs)
  }
  return rows
}
