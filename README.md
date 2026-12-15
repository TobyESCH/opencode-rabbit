# Rabbit companion

A local OpenCode V2 TUI plugin. The sidebar displays kanmandev's animated
pixel rabbit using OpenTUI's native image renderer, with transparent areas
showing the terminal UI background. It automatically chooses Kitty/Sixel
graphics when supported, otherwise native colored blocks. A styled-text
fallback is available if image loading fails. The 27×27 sprite uses 27 columns and
14 terminal rows. Idle plays four frames; working plays seven running
frames, using the timing from the artist's preview GIFs. Original sprite
pixels are loaded into cached RGBA images; a transparent bottom row pads the
image to 28 pixels for exact half-block alignment. Animation is scheduled by
the plugin rather than relying on automatic GIF playback.

After 30 seconds continuously idle, the rabbit plays the five-frame sleep
animation. It wakes immediately when the session starts running. Switching
sessions or showing the rabbit again resets the idle timer. All animations
use the same dark-brown fur palette with pink ears.

The home screen shows a sleeping rabbit above the footer immediately.
It sleeps under a larger gold table with a pink-and-white tablecloth,
reconstructed from the user's drawing. The home scene is 52×36 pixels
(52 columns × 18 terminal rows); the rabbit keeps its original pixel size.
The `/rabbit` visibility toggle applies to both home and the session sidebar.

Artwork: [Bunny animated pixel art by kanmandev](https://kanmandev.itch.io/bunny-animated).
Imported from the user's `Bunny(demo).zip` and `sleep.gif`. The original assets are licensed
by their creator, not owned by this plugin. See the license in the downloaded
ZIP; do not redistribute the sprites as a standalone asset pack.

`import-sprites.py` regenerates `sprites.json` from that ZIP and the optional
sleep GIF (second argument) using Pillow. Pass both to retain sleep support.
The earlier ASCII artwork and its `bug` signature remain in `frames.ts`.

Use `/rabbit` or **Toggle rabbit companion** in the command palette to hide
or show it. Visibility is remembered. The sidebar must be visible and the
terminal wide enough for OpenCode to display it.

The small activity label follows the displayed session's running state.
Timers are cancelled when the activity changes, the rabbit unmounts, or the
plugin unloads.

## Installation

Add this directory's absolute path to `plugins` in
`~/.config/opencode/cli.json`. Keep any existing plugins and settings.
Use `/reload` to reload configuration if necessary.

## Mini

OpenCode 2.2.3's public plugin API does not expose a Mini drawing slot or a
custom-spinner registration API. This plugin currently renders only in the
full-screen TUI. `frames.ts` includes the approved compact rabbit frames for
future Mini integration; they are not currently displayed there.
