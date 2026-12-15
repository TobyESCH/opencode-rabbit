import { Plugin, usePlugin } from "@opencode/plugin/tui"
import { NativeImage } from "@opentui/core"
import { createEffect, createSignal, For, onCleanup, Show } from "solid-js"
import sprites from "./sprites.json"
import { halfBlocks } from "./pixels"
import { homeScene } from "./home-scene"

// Dark warm-brown fur with contrasting shadows.
const furColors: Record<string, string> = {
  "#e6e6e6": "#966b49",
  "#cecece": "#745035",
  "#a9a9a9": "#523927",
  "#c4c4c4": "#6b4931",
  "#8c8c8c": "#422e20",
}
const palette = sprites.palette.map((color) => color ? furColors[color] ?? color : null)

const animations = {
  idle: sprites.animations.idle.frames.map((frame) => halfBlocks(frame, palette)),
  run: sprites.animations.run.frames.map((frame) => halfBlocks(frame, palette)),
  sleep: sprites.animations.sleep.frames.map((frame) => halfBlocks(frame, palette)),
}

function Rabbit(props: { sessionID?: string; asleep?: boolean; table?: boolean }) {
  const context = usePlugin()
  const scene = props.table ? homeScene(sprites.animations.sleep.frames[0], palette) : undefined
  const width = scene?.width ?? sprites.width
  const height = scene?.height ?? 28
  const colors = scene?.palette ?? palette
  const frameFor = (frame: string[]) => props.table ? homeScene(frame, palette).frame : frame
  const frames = {
    idle: sprites.animations.idle.frames.map(frameFor),
    run: sprites.animations.run.frames.map(frameFor),
    sleep: sprites.animations.sleep.frames.map(frameFor),
  }
  const rendered = props.table ? {
    idle: frames.idle.map((frame) => halfBlocks(frame, colors)),
    run: frames.run.map((frame) => halfBlocks(frame, colors)),
    sleep: frames.sleep.map((frame) => halfBlocks(frame, colors)),
  } : animations
  const [index, setIndex] = createSignal(0)
  const [imageFailed, setImageFailed] = createSignal(false)
  const [sleeping, setSleeping] = createSignal(false)
  // Keep the 27px sprite unchanged and add one transparent bottom row so
  // the block fallback maps exactly onto 14 terminal rows.
  const images: Record<"idle" | "run" | "sleep", NativeImage[]> = { idle: [], run: [], sleep: [] }
  try {
    for (const name of ["idle", "run", "sleep"] as const) {
      for (const frame of frames[name]) {
        const rgba = new Uint8Array(width * height * 4)
        for (let y = 0; y < frame.length; y++) {
          for (let x = 0; x < width; x++) {
            const color = colors[parseInt(frame[y][x], 16)]
            if (!color) continue
            const offset = (y * width + x) * 4
            rgba[offset] = parseInt(color.slice(1, 3), 16)
            rgba[offset + 1] = parseInt(color.slice(3, 5), 16)
            rgba[offset + 2] = parseInt(color.slice(5, 7), 16)
            rgba[offset + 3] = 255
          }
        }
        images[name].push(NativeImage.fromRgba(rgba, width, height, undefined, {
          owner: context.renderer.nativeScene.resourceContext,
        }))
      }
    }
  } catch {
    setImageFailed(true)
  }
  onCleanup(() => {
    void context.renderer.idle().then(() => {
      for (const image of [...images.idle, ...images.run, ...images.sleep]) image.dispose()
    })
  })
  const working = () =>
    props.sessionID !== undefined && context.data.session.status(props.sessionID) === "running"
  createEffect(() => {
    // Reset on session switches as well as running/idle transitions.
    const sessionID = props.sessionID
    const running = working()
    setSleeping(false)
    if (!sessionID || running) return
    const timer = setTimeout(() => setSleeping(true), 30 * 1000)
    onCleanup(() => clearTimeout(timer))
  })
  const state = () => (props.asleep ? "sleep" : working() ? "run" : sleeping() ? "sleep" : "idle")

  createEffect(() => {
    const durations = sprites.animations[state()].durations
    let frame = 0
    let timer: ReturnType<typeof setTimeout>
    setIndex(0)
    const advance = () => {
      timer = setTimeout(() => {
        frame = (frame + 1) % durations.length
        setIndex(frame)
        advance()
      }, durations[frame])
    }
    advance()
    onCleanup(() => clearTimeout(timer))
  })

  const rows = () => rendered[state()][index() % rendered[state()].length]

  return (
    <box flexDirection="column" flexShrink={0} paddingTop={1}>
      <box width={width} height={height / 2} flexShrink={0} flexDirection="column">
        <Show when={!imageFailed()} fallback={
          <For each={rows()}>{(row) => (
            <text width={width} height={1} wrapMode="none">
              <For each={row}>{(run) => <span style={{ fg: run.fg, bg: run.bg }}>{run.text}</span>}</For>
            </text>
          )}</For>
        }>
          <image
            width={width}
            height={height / 2}
            fit="fill"
            protocol="auto"
            source={images[state()][index() % images[state()].length]}
            onError={() => setImageFailed(true)}
          />
        </Show>
      </box>
      <Show when={!props.asleep}>
        <text height={1} fg={context.theme.text.muted}>
          {working() ? "  * keeping you company..." : " "}
        </text>
      </Show>
    </box>
  )
}

export default Plugin.define({
  id: "local.rabbit",
  setup(context) {
    const [settings, update] = context.storage.store("settings", { initial: { visible: true } })

    context.keymap.layer(() => ({
      commands: [
        {
          id: "local.rabbit.toggle",
          title: "Toggle rabbit companion",
          palette: true,
          slash: { name: "rabbit" },
          run: async () => {
            await update((draft) => {
              draft.visible = !draft.visible
            })
          },
        },
      ],
    }))

    const removeSidebar = context.ui.slot({
      append: "sidebar.content",
      render: (props) => (
        <Show when={settings.visible}>
          <Rabbit sessionID={props.sessionID} />
        </Show>
      ),
    })

    const removeHome = context.ui.slot({
      before: "home.footer",
      render: () => (
        <Show when={settings.visible}>
          <box alignItems="center" flexDirection="column" flexShrink={0}>
            <Rabbit asleep table />
          </box>
        </Show>
      ),
    })

    return () => {
      removeSidebar()
      removeHome()
    }
  },
})
