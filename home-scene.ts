// Pixel reconstruction of the user's table drawing. Each cloth cell is 2×2
// pixels; the rabbit retains its original pixels and is smaller than the table.
export function homeScene(source: string[], rabbitPalette: (string | null)[]) {
  const width = 52
  const height = 36
  const palette = [...rabbitPalette, "#f5b755", "#ffffff", "#ec4d86", "#ee9fbc"]
  const colors = Object.fromEntries(["w", "W", "P", "p"].map((key, i) =>
    [key, (rabbitPalette.length + i).toString(16)]))
  const table = Array.from({ length: 30 }, () => Array(44).fill("0"))
  for (let y = 4; y < 30; y++) {
    for (let x = 0; x < 42; x++) {
      if (y < 8 || x < 4 || x >= 38) table[y][x] = colors.w
    }
  }
  const cloth = [
    "PPWpWWPPPWWWPPWWpppWW ",
    "PWpppWWPWWpWWWWWppWPWP",
    "WW                WPPP",
    "                   WPW",
    "                   WWW",
    "                    Wp",
  ]
  for (let y = 0; y < cloth.length; y++) {
    for (let x = 0; x < cloth[y].length; x++) {
      const color = colors[cloth[y][x]]
      if (!color) continue
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) table[y * 2 + dy][x * 2 + dx] = color
      }
    }
  }
  // Enlarge only the table with nearest-neighbour scaling.
  const pixels = Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) => table[Math.floor(y * 30 / height)][Math.floor(x * 44 / width)]))
  // Use the animation's fixed canvas, not each frame's bounds, to avoid jitter.
  // Sleep artwork occupies x=8..23, y=10..19; align its feet with the leg ends.
  for (let y = 0; y < source.length; y++) {
    for (let x = 0; x < source[y].length; x++) {
      const tx = x + 10
      const ty = y + 15
      if (source[y][x] !== "0" && ty < height && tx < width) pixels[ty][tx] = source[y][x]
    }
  }
  return { width, height, palette, frame: pixels.map((row) => row.join("")) }
}
