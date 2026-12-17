# Web App Template: one file

A page for one animation, in a single `index.html` (about 45 KB). Open it with a double click: no build, no server, nothing is loaded from the network. Its look and its animation bar are those of the `light-version` branch: header, left and right panels that can be hidden, footer, English and Russian, 15 colour palettes, dark and light theme.

The demo is an actogram with **made-up data**: one row is one day. The daily rhythm comes 40 minutes later every day and is reset every 12 days.

## A new animation

Copy `index.html` and change its first three sections:

1. **Texts:** every word on the page, in English and Russian.
2. **Settings:** `RECORD` (its length, the reset moments, how long before a reset to land, the speed range, the caption of the time), `OPTIONS` (sliders and switches of the right panel), `LEGEND` (cards of the left panel), the palette and theme of a first visit, and `STORAGE`, a name of its own for every project.
3. **Your drawing:** `draw(c, { time, step, width, height, o, color })` paints the moment `time` on a canvas, `facts()` gives the live values for the right panel.

Section 4 is the frame: do not touch it. The same goes for coding assistants: sections 1 to 3 only.

## The animation bar

- **Back and forward** land shortly before the previous or the next reset, so that the reset itself is seen. The small marks on the time bar are the resets.
- **Speed** is a logarithmic slider: ×1, ×10, ×100, ×1000 and ×10000 stand at equal distances.
- Time moves by real seconds × speed. When the screen cannot show every step, frames are skipped and the speed stays.
- **Space** plays and pauses. After five runs the animation stops by itself.

## Compared with `light-version`

Not here: the font picker, panels of adjustable width, password protection, the `/controls` gallery. This branch continues the history of `light-version`, but holds only the files it needs, so that there is nothing else to read (`.gitignore` hides the build files of the other branches when you switch between them in one folder).

MIT licence, see `LICENSE`.
