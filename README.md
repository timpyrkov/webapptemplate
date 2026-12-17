# Web App Template: light version

![The light version with the Solar System demo](img/dashboard.jpg)

A Next.js app shell for small web apps that animate one block of an algorithm, or a whole one. It is the `master` template with less in it: the layout and the animation bar work the same.

- **Header** (name, tagline that opens About, language, palette, dark/light, ⚙ menu, panel toggles), **left and right side panels** (hidden, shown and resized by the visitor; they float over the content on narrow screens), **main panel**, **footer** with a disclaimer
- **Animation bar**: play/pause, back and forward to just before a reset, time bar, logarithmic speed slider
- English and Russian, 15 palettes, dark and light themes, one flat style
- Choices are saved in the browser (localStorage)

The branch `superlight` has the same look in one HTML file that opens with a double click.

## Run

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev            # http://localhost:3000 (another port: npm run dev -- -p 3100)
npm run build          # production build
npm start              # serve the production build
```

## What was removed compared with master

| | master | light |
|---|---|---|
| Languages | 9 | English and Russian |
| Styles | Flat, Gradient, Volume, Glow | Flat: no gradients, shadows or bevels, and no Style picker |
| Fonts | Default, System, Orbitron, Digital | Default, System, Orbitron |
| Animation bar | inside the demo | `src/layout/playback/`, for any project |
| Page `/`, gzip | 204 KB JavaScript, 9 KB CSS | 173 KB JavaScript, 6 KB CSS |

The Digital font (Seven Segment) is licensed for non-commercial use only, so it is not in this version. Orbitron has a free licence and is downloaded only when a visitor picks it. The palettes, themes, panels, controls and password protection are those of master.

One thing works differently: Back pressed several times in a row while the animation plays goes on to earlier resets. In master it returns to the same one.

## Starting a new project

```bash
git clone --depth 1 -b light-version https://github.com/timpyrkov/webapptemplate.git my-app
cd my-app && rm -rf .git && git init && npm install
```

1. **Content:** replace the files in `src/project/` with your own. `index.ts` exports `project`: the page title, `Main`, and optionally `Provider`, `Left`, `Right` and `panels` (all explained in `src/layout/types.ts`). Without `Left` or `Right` that panel and its toggle disappear.
2. **Strings:** in `src/i18n/en.json` and `ru.json` rewrite `app.*`, `about.*`, `disclaimer.*`, `footer.*`, `panel.*` and `play.back` / `play.forward` (what a reset is called in your app), and replace the `demo.*` keys.
3. **Names:** `name` in `package.json`, `STORAGE_PREFIX` in `src/layout/lib/storedValue.ts`, the icons in `public/`, the copyright line in `LICENSE`, this file.
4. **Palette and theme of a first visit:** `src/layout/theme/choices.ts`.

## The animation bar

A project says what its record is, and draws the moment it is given. This is a complete project:

```tsx
// src/project/Rhythm.tsx
"use client";
import type { ReactNode } from "react";
import { PlaybackBar, PlaybackProvider, usePlaybackTime } from "@/layout/playback";

const DAY = 24 * 60;  // the unit of time is yours; here it is a minute

export function RhythmProvider({ children }: { children: ReactNode }) {
  return (
    <PlaybackProvider
      length={60 * DAY}                             // length of the record
      resets={(k) => k * 12 * DAY}                  // moment of reset number k = 1, 2, 3, ...; or a list of moments
      lead={60}                                     // back and forward land one hour before a reset
      speed={{ min: 1, max: 10000, start: 1000 }}   // the slider, in units per second: ×1 is a minute per second
    >
      {children}
    </PlaybackProvider>
  );
}

export function RhythmMain() {
  const { time } = usePlaybackTime();  // the moment to draw; changes every frame
  const days = time / DAY;
  const peak = (days % 12) * 2;        // hour of a peak that comes 2 hours later every day, until a reset
  return (
    <div className="stage">
      <svg viewBox="0 0 24 10" style={{ flex: 1, minHeight: 0 }}>
        <circle cx={peak} cy={5} r={0.5} fill="var(--primary-3)" />
      </svg>
      <PlaybackBar caption={(t) => `Day ${Math.floor(t / DAY) + 1}`}
        marks={[0, 20, 40, 60].map((d) => ({ at: d * DAY, label: String(d) }))} />
    </div>
  );
}
```

```ts
// src/project/index.ts
import type { Project } from "@/layout/types";
import { RhythmMain, RhythmProvider } from "./Rhythm";

export const project: Project = { metadata: { title: "My rhythm" }, Provider: RhythmProvider, Main: RhythmMain };
```

- **Speed:** ×1 is one unit of your time per second. Every power of ten takes the same distance on the slider, and the thumb sticks to it.
- **Smooth at any speed:** the time advances by real seconds × speed. When the screen cannot show every step, frames are skipped and the speed stays. A frame longer than 0.1 s counts as 0.1 s, so a hidden tab resumes instead of jumping.
- **Back and forward** keep the play state and go round the record. **Space** is play/pause. After 5 runs (`loops`) the animation stops at the start.
- **In your components:** `usePlaybackTime()` gives `time` and `step` (the time covered by the last frame, for motion blur: see `sweepPerFrame` in `src/layout/lib/animation.ts`). `usePlayback()` gives `playing`, `speed`, `setTime`, `jump` and `reset`. Read the time only where you draw: whatever reads it renders again every frame.
- **More sliders in the bar:** put `<BarControl>` inside `<PlaybackBar>`, as the demo does for the zoom.

## Optional modules

- **Controls** (`src/controls`): 17 controls, all shown at `/controls`. The animation bar uses the button and the slider. To drop the gallery, delete `src/app/controls/`, `src/controls/Gallery.tsx` and `gallery.css`.
- **Password protection** (`src/auth`, `src/proxy.ts`): off by default. `AUTH_ENABLED=true` turns it on, with `AUTH_USERNAME`, `AUTH_PASSWORD` (**demo/demo until you set your own**) and `AUTH_SECRET` (a long random string for production) in `.env.local` or in the settings of the hosting.

## Checks

```bash
npx tsc --noEmit
npm run lint           # warnings only in src/controls/wc and src/layout/theme/*.js
npm run i18n:check     # which strings Russian is missing
npm run build
```

## For coding assistants: what to change and what not

- **Change:** `src/project/`, the strings in `src/i18n/*.json`, and the names listed in step 3 above.
- **Do not change:** `src/layout/` (the frame and the animation bar), `src/controls/`, `src/auth/`, `src/proxy.ts`, `src/app/`. `layout/` imports nothing from the project except `@/project`.
- Every visible string goes through `t()` and stands in both language files. Colours come only from the CSS variables (`--neutral-1..12`, `--primary-1..5`, `--category-1..7`), so that all palettes and both themes work.
- Draw from `usePlaybackTime().time`. Do not move things with timers or by a fixed amount per frame: the speed would then depend on the screen.
- Next.js 16 differs from older versions: its documentation is in `node_modules/next/dist/docs/`.

MIT licence, see `LICENSE`.
