// Original artwork supplied by the user. Preserve the artist's signature: bug.
const lines = [
  "                     /\\    .-\" /",
  "                    /  ; .'  .'",
  "                   :   :/  .'",
  "                    \\  ;-.'",
  "       .--\"\"\"\"--..__/     `.",
  "     .'           .'    `o  \\",
  "    /                    `   ;",
  "   :                  \\      :",
  " .-;        -.         `.__.-'",
  ":  ;          \\     ,   ;",
  "'._:           ;   :   (",
  "    \\/  .__    ;    \\   `-.",
  " bug ;     \"-,/_..--\"`-..__)",
  "     '\"\"--.._:",
]

export const width = Math.max(...lines.map((line) => line.length))
export const height = lines.length
export const awake = lines.map((line) => line.padEnd(width)).join("\n")
export const blink = awake.replace("`o", "`-")
export const compact = { awake: "(\\_/) (o.o)", blink: "(\\_/) (-.-)" }

// One timer per mounted rabbit; disposal also cancels a blink in progress.
export function animateBlink(setClosed: (closed: boolean) => void) {
  let stopped = false
  let timer: ReturnType<typeof setTimeout>

  function schedule() {
    timer = setTimeout(() => {
      if (stopped) return
      setClosed(true)
      timer = setTimeout(() => {
        if (stopped) return
        setClosed(false)
        schedule()
      }, 120)
    }, 3000 + Math.random() * 3000)
  }

  schedule()
  return () => {
    stopped = true
    clearTimeout(timer)
  }
}
