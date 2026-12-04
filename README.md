<h1><p align="left">
  <img src="https://github.com/timpyrkov/webapptemplate/blob/master/public/icons/apple-touch-icon.png?raw=true" alt="Web App Template logo" height="30" style="vertical-align: middle; margin-right: 10px;">
  <span style="font-size:2.5em; vertical-align: middle;"><b>Web App Template</b></span>
</p></h1>

### Template web UI layout

A Next.js app shell with:

- **Header**: app name, tagline (opens About), language, colour palette, dark/light theme, ⚙ settings menu, left/right panel toggles
- **Left and right side panels**: collapsible, fixed or removed per project; resizable by dragging (or with the arrow keys; double-click resets); they float over the content on narrow screens
- **Main panel** in the middle
- **Footer** with a one-line disclaimer; the full text is in About
- **9 languages** (en, es, it, fr, de, ru, ko, ja, zh; easy to trim or extend), **15 palettes**, dark and light themes
- **4 visual styles**: Flat, Gradient, Volume, Glow, from [webappcontrols](https://github.com/timpyrkov/webappcontrols). Keep all four with a picker, or keep one.
- **17 controls** (optional module): buttons, fields, toggles, sliders, knobs, gauges, charts, calendar, colour picker. Gallery at `/controls`.
- **Settings saved in the browser** (localStorage), and **optional password protection**

The demo content is an animation of the Solar System. The animation is in the main panel, with Play/Pause, a speed slider and a time bar under it. A scrollable list of descriptions is in the left panel, and the settings are in the right panel. The demo uses the controls, so switching the style restyles it too.

## Run

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm run lint
npm run i18n:check   # which strings each language is missing
```

## Layout

```
src/
  app/        Next.js routing glue only: root layout (providers, fonts, icons) and page
  layout/     the template: header, footer, side panel frames, resizer, About, settings menu,
              theme/ (palettes, dark/light), styles/ (Flat, Gradient, Volume, Glow)
              and lib/ (animation timing, localStorage values, focus trap)
  project/    the content that fills the panels: here, the Solar System demo
  i18n/       languages.ts (the list), I18nProvider, one JSON per language (layout and project strings)
  controls/   optional: the 17 controls as React components (wc/ holds the Web Components), gallery at /controls
  auth/       optional password protection, with proxy.ts, app/login and app/api/auth
scripts/      i18n-check.mjs
```

`layout/` never imports project files except the entry point `@/project`. `project/` may use the layout's public hooks (`useI18n`, `useTheme`), its CSS tokens, and `@/controls`.

### The contract (`src/layout/types.ts`)

`src/project/index.ts` exports one object:

```ts
export const project: Project = {
  metadata: { title: "…", description: "…" },  // optional, merged over the defaults
  Provider: MyStateProvider,  // optional: state shared by the main view and side panels
  Main: MyMainView,           // main panel content
  Left: MyLeftContent,        // optional: leave out and the left panel and its toggle disappear
  Right: MyRightContent,      // optional, same for the right panel
  panels: {                   // optional: how the side panels behave (see below)
    left: { mode: "fixed", resizable: false, width: 240 },
    right: { mode: "none" },
  },
};
```

### Side panels: collapsible, fixed or removed

Each side has `panels.left` / `panels.right` options in `src/project/index.ts`:

| Option | Values | Default |
|---|---|---|
| `mode` | `"collapsible"`: header toggle, choice remembered. `"fixed"`: always shown, no toggle. `"none"`: removed, with its toggle. | `"collapsible"` |
| `resizable` | drag handle on the inner edge | `true` |
| `width`, `minWidth`, `maxWidth` | px | left 260 (200–440), right 360 (300–900) |

Leaving out `Left` or `Right` removes that panel too. A fixed panel stays docked while the window has room for it (left from 720 px wide, right from 1100 px). On narrower screens it floats over the content behind a toggle, because there is no room for a column and it would otherwise be unreachable.

## Starting a new project from the template

1. Replace `src/project/` with your own folder that exports `project` from `index.ts` (import your CSS there).
2. In every `src/i18n/*.json`: change `app.*`, `about.*`, `disclaimer.*`, `footer.*` and `panel.left` / `panel.right` (the panel headings), and replace the `demo.*` keys with your own.
3. Change `STORAGE_PREFIX` in `src/layout/lib/storedValue.ts`, so the new app's saved settings do not mix with another app on the same domain.

## Saved settings

Everything a visitor chooses is kept in their browser's **localStorage**: per browser, nothing sent to a server, and synced between open tabs. Every key starts with `STORAGE_PREFIX` (`webapptemplate.`).

| Key | What |
|---|---|
| `theme` | palette, dark/light and style |
| `lang` | interface language |
| `panels`, `panel-widths` | which side panels are open, and their widths |
| `demo` | the demo's view settings: orbits, moons, labels, body size, speed, zoom |

Playback, the time position and the selected body are not saved, so each visit starts fresh.

For project settings, use `createStoredSettings(name, defaults, clean)` from `src/layout/lib/storedValue.ts`. It returns `{ use, set, reset }`. A saved field is used only if it has the same type as its default, `clean` can clamp values, and new fields simply take their defaults, so changing the settings never breaks an old browser. Values are read after hydration, so server and browser render the same HTML first, with no hydration errors.

Why localStorage: it is the simplest fit for small preferences. **sessionStorage** forgets everything when the tab closes. **Cookies** go to the server on every request and are only worth it if the server must render the user's choice (for example the theme without a first-paint flash). **IndexedDB** is for large data (files, caches). The **URL query** is for views meant to be shared by link.

## Languages

All languages are listed in `src/i18n/languages.ts`, one line each, plus one JSON file per language.

- **English is required.** `en.json` is the reference, and the type of `LANGUAGES` refuses a list without `en`.
- **Fallback.** A string that is missing or empty in a language shows in English, and if English lacks it too, the key itself shows. A language file can therefore be partial. `npm run i18n:check` lists what each file is missing, and fails on keys that are not in `en.json` (typos, leftovers).
- **Default language.** On the first visit the browser's preferred languages are checked in order, first exactly (`pt-BR`), then by base language (`pt`). The first supported one wins, otherwise English. After that, the visitor's choice is saved. A saved language that the app no longer supports falls back the same way.
- **Remove a language:** delete its line in `languages.ts` and its JSON file. **Add one:** copy `en.json` to `<code>.json`, translate it, and add a line `xx: { name: "<its own name>", dict: xx }`.
- **English only:** with a single language left, the language pickers disappear.

## Visual styles

There are four styles from webappcontrols. Each one is a single CSS file in `src/layout/styles/`, scoped to `<html data-style="...">`:

| Style | Look |
|---|---|
| **Flat** | solid fills, hairline borders, no gradients or shadows |
| **Gradient** (default) | two-anchor vertical gradients on raised surfaces |
| **Volume** | bevelled plates sunk into niches: pseudo-3D depth |
| **Glow** | Volume's depth, with dark active surfaces whose captions, icons and values glow in the accent colour |

Each file has two parts. Part 1 holds the tokens and control variables, as in webappcontrols. Part 2 paints the template's own elements: buttons, fields, selects, menus, panels and the title. All four follow the palette and dark/light theme. With more than one style listed, a **Style** picker shows in the ⚙ menu and the choice is saved.

**Keep one style (lighter):** in `src/layout/styles/index.ts`, delete the other styles' two lines (the `import "./x.css"` and the entry in `STYLES`), then delete their CSS files. Only the remaining style ships (checked in a production build), and the picker disappears. If Gradient is removed, the default becomes the first style left.

**Add a style:** copy a CSS file, replace its `data-style` name, and add the two lines to `index.ts` and a `style.<name>` string to the language files. The `canvas` flags (`flat`, `volume`, `glow`) choose how the knob, gauges and charts draw themselves.

## Controls (optional)

`src/controls` holds the 17 controls of webappcontrols. They are Web Components (in `wc/`, with small changes listed below) wrapped as React components, and they follow the palette, theme and style automatically:

`Button`, `TextField`, `Checkbox`, `Radio`, `Toggle`, `Segmented`, `Slider`, `VerticalSlider`, `Progress`, `Knob`, `CircularGauge`, `LinearGauge`, `Notification`, `BarChart`, `LineChart`, `Calendar`, `ColorPicker`

```tsx
import { Slider, Toggle } from "@/controls";

<Toggle label={t("demo.show.moons")} checked={moons} onChange={setMoons} />
<Slider aria-label={t("demo.zoom")} min={0.5} max={12} step={0.1} value={zoom} onChange={setZoom} />
```

- **Values are controlled:** pass `value`/`checked` and update it in `onChange`.
- **Loading:** the components register on first use (they need a browser), so pages without controls don't load them.
- **Gallery:** `/controls` shows every control with live state, in the current palette, theme and style. It is a developer reference, so its captions are not translated.
- **Customising:** a control's look can be tuned with its CSS variables, passed inline through `style` (for example `{ "--btn-radius": "50%" }`). Inline values win over the styles, which set those variables with more specific selectors. The canvas controls fill their box; `controls.css` gives them webappcontrols' default sizes, and `style`/`className` can override them.
- **Changes from webappcontrols:**
  - Sliders take a `step` (fractions allowed) and follow fast value updates (for example a 60 fps time bar) without rebuilding themselves.
  - Sliders, checkboxes, radios and toggles can be used from the keyboard, with proper roles for screen readers.
  - The push button reacts to Enter and Space, and passes its `aria-label` on, so icon-only buttons have a name.

**To remove the controls:** delete `src/controls/` and `src/app/controls/`, and `"/controls"` from `BARE_PAGES` in `src/layout/AppShell.tsx`. The styles stay; their control variables simply go unused. Any project code that imports `@/controls` must switch to its own elements first. The demo uses them in `PlaybackBar.tsx` and `SimSettings.tsx`.

## Password protection (optional)

There is a sign-in page with a username and password. It is **off by default**. When on, every page and API request without a valid session goes to `/login` (pages) or gets 401 (API). Icons, fonts and build files stay public so the sign-in page can load.

Environment variables (local: `.env.local`; Vercel: Project → Settings → Environment Variables; Render: Service → Environment):

| Variable | Default | |
|---|---|---|
| `AUTH_ENABLED` | off | `true` turns protection on |
| `AUTH_USERNAME` | `demo` | |
| `AUTH_PASSWORD` | `demo` | **set your own before deploying** |
| `AUTH_SECRET` | derived from the credentials | signs session cookies; set a long random string in production (`openssl rand -base64 32`) |

To try it locally, put `AUTH_ENABLED=true` in `.env.local`, restart `npm run dev`, open the site and sign in with demo/demo. A Log out button appears in the header. Remove the line (or set `false`) to turn it off. After changing env variables on Vercel or Render, redeploy.

How it works: `src/proxy.ts` (Next 16's name for middleware) checks an HttpOnly, SameSite=Lax session cookie on every request. The cookie is signed with HMAC-SHA256 and expires after 7 days. Sessions are stateless, so no database is needed, and it runs the same on Vercel and Render. The username and password are compared in constant time, and failed attempts are delayed. This is one shared password: a gate for demos and private previews. For individual user accounts, use a proper auth provider.

**To remove it entirely:** delete `src/auth/`, `src/proxy.ts`, `src/app/login/` and `src/app/api/auth/`, then remove the `LogoutButton` import and line in `src/layout/Header.tsx`, the `"/login"` entry in `BARE_PAGES` in `src/layout/AppShell.tsx`, and the `auth.*` keys from the language files.

## Animation

Requirement: **animations stay smooth at every speed, and their speed never depends on the frame rate.** Every project uses `src/layout/lib/animation.ts` for this:

- **One loop, at the display rate.** `useAnimationLoop(onFrame, active)` runs a single `requestAnimationFrame` loop. rAF fires once per screen refresh (16.7 ms at 60 Hz, 8.3 ms at 120 Hz) and pauses in hidden tabs. Nothing is drawn more often than that, because nobody would see it. The ~4 ms limit sometimes quoted applies to nested `setTimeout`/`setInterval`, which must not drive animation. `maxFps` can cap the rate lower (for example to save battery).
- **Time-based, not frame-based.** Each frame gets the real elapsed `dt`, capped at 0.1 s so a stall or a hidden tab resumes instead of jumping. Simulated time advances by `dt × speed`, so a slow device shows fewer frames of the same motion, not slower motion.
- **Frames are skipped, simulation steps are not.** A simulation that must integrate in fixed steps (physics, ODEs) uses `createFixedStepper({ step, maxSteps })`. At high speed it runs many steps per drawn frame and carries the remainder to the next frame. Its `alpha` lets you interpolate between steps when drawing. When a frame would need more than `maxSteps`, the steps get longer (`coarse: true`) instead of the simulation slowing down or freezing the page. Closed-form motion (like the demo's orbits) needs no steps: each frame computes the state at the current time.
- **Too fast to see: blur, don't jump.** When something moves farther in one frame than the eye can follow, it appears to jump or even run backwards (wagon-wheel aliasing). `sweepPerFrame(period, simDtPerFrame)` gives the angle covered in one frame. Above about 0.3 rad per frame, draw a motion-blur trail along the path instead of a dot, and fade the dot as the trail grows. The demo does this for fast moons and, at top speed, for the inner planets.

## Development notes (also for AI coding agents)

- Next.js 16.3.8 (App Router, Turbopack). It differs from older versions, so read the bundled docs in `node_modules/next/dist/docs/` before using Next APIs. `agentRules: false` in `next.config.ts` stops `next dev` from generating an `AGENTS.md`.
- Checks: `npx tsc --noEmit`, `npm run lint`, `npm run i18n:check`, `npm run build`. Lint warnings in `src/layout/theme/palettes.js`, `palette_tools.js` and `src/controls/wc/` are expected (vendored files from webappcontrols).
- Every UI string goes through `t()`. Add each new key to `en.json` and, ideally, to every other language file (missing ones show in English).
- UI colours come only from the CSS variables that the palette engine sets (`--neutral-*`, `--primary-*`, `--link`, ...). Do not hard-code them.
