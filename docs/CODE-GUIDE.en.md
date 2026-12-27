# Code guide — Hard Ideas Lab

This walks the project in the order it is actually read. The goal: you can change any station, or
add a new one, without touching the rest.

## The idea in two lines

Every station is a separate file that calls `LAB.define({...})` and registers itself. The engine
(`core.js`) builds the page, hands the station an `api` object for drawing and controls, and calls
`init(api)`. No framework, no libraries: plain JavaScript plus Canvas 2D.

## File order

| File | Role |
|---|---|
| `template.html` | Page shell with three placeholders the build fills in |
| `styles.css` | All styling: dark theme, grid, cards, RTL/LTR |
| `core.js` | Language, routing, shared controls, the canvas stage |
| `station-01-tunneling.js` … `station-10-venus-greenhouse.js` | The ten stations |
| `build.mjs` | Inlines everything into `Strange-Facts-Lab.html` |
| `SOURCES.md` | Sources and model assumptions per station |

## 1) template.html

One page with `<style>/*{{STYLES}}*/</style>`, `<script>/*{{CORE}}*/</script>` and
`<script>/*{{STATIONS}}*/</script>`. The build replaces the three with the real files. There are no
external links at all — no web fonts, no libraries — which is why the file runs offline.

## 2) core.js — the engine

- **`LAB.define(s)`** adds a station. On-screen order comes from `s.num`, not load order.
- **Language**: `LAB.lang` comes from `?lang=ar|en`, then `localStorage`, then Arabic.
  `LAB.pick({ar,en})` selects a string; `LAB.fmt(v, d)` formats numbers.
- **`render()`** reads `#/s3` from the URL, builds the home page or the station, sets `dir` to
  `rtl`/`ltr`, and wires the language and navigation buttons.
- **`stationHTML(num)`** is the fixed shell for every station (title, fact, stage, metrics,
  controls, takeaway, source line, navigation).
- **`initStation(num)`** builds the `api` object and calls `s.init(api)`. A failing station shows
  an error in the stage area only; the rest of the app keeps working.
- **`makeStage(host, o)`** creates the canvas, sizes it by `devicePixelRatio` so it is not blurry,
  and redraws on resize through `ResizeObserver`.
- **`makeMetric(host, o)`** is one number card; it returns `set(v, unit)`.
- **`ui.slider / ui.segmented / ui.toggle / ui.button`** are the controls. Sliders stay
  `direction: ltr` so dragging never inverts in the Arabic layout.
- **`api.anim(fn)`** runs a `requestAnimationFrame` loop with `dt` in seconds, capped at 0.05 so a
  backgrounded tab does not jump on return.
- **`stopAll()`** runs on every route change: cancels the loop, disconnects the observer, runs any
  station cleanup. Without it, loops keep drawing off-screen.

## 3) Stations — the shared shape

```js
LAB.define({
  id: 'venus-greenhouse', num: 10,
  icon: '<svg …>',                 // card icon
  title: { ar: '…', en: '…' },      // station title
  subtitle: { ar: '…', en: '…' },   // category
  card: { ar: '…', en: '…' },       // one line on the home card
  fact: { ar: '…', en: '…' },       // the full scientific explanation
  tryThis: { ar: '…', en: '…' },    // the "Try this" hint
  schematic: true,                   // shows the "schematic" badge
  source: { label: '…', url: '…' },  // printed under the station
  init: function (api) { … }
});
```

Inside `init`:

1. **Constants** at the top, each with a comment saying where the number comes from.
2. **`api.metric(...)`** for the live number cards.
3. **`api.ui.slider / toggle / button`** for the learner's controls.
4. **`function draw()`** paints the whole scene every frame. Nothing accumulates in the canvas,
   so redrawing at any size is safe.
5. **`api.anim(dt => …)`** advances the physics and calls `draw()`.
6. **`api.setTakeaway(...)`** fills the orange conclusion bar.

### Where each formula lives

| Station | Formula | Function |
|---|---|---|
| 1 Tunnelling | `T = 1/(1 + V²sinh²(κL)/(4E(V−E)))`, `κ=√(2m(V−E))/ħ`, `ħ²/2m = 0.0381 eV·nm²` | `transmission()` |
| 2 Double slit | `I = cos²(πdu/λ)·sinc²(πau/λ)` | `intensity()` |
| 3 Time dilation | `γ = 1/√(1−v²/c²)`, emerging from `vy = c√(1−v²)` | `step()` |
| 4 Square–cube | `4πr²`, `(4/3)πr³`, `3/r` | `update()` |
| 5 Half-life | `N = N₀·2^(−t/t½)`, atom lifetime `−ln(U)/ln2` | `draw()` / atom seeding |
| 6 Resistance | kill `0.999·dose` of susceptible, `0.05·dose` of resistant, then double | `oneGeneration()` |
| 7 Rayleigh | `w = 1/λ⁴`, `am = 1/sin(h)`, sky `1−e^(−0.55·w·am)` | `scene()` |
| 8 Entropy | `S = k_B ln C(N,k)`, `k_B = 1.380649×10⁻²³` | `lnFact()` / `lnC()` |
| 9 Helium | `Tb(P)=4.2+0.045(P−1)`, `Tm(P)=1.6+0.04(P−25)` | `boil()` / `meltT()` |
| 10 Venus | `T = [S(1−A)/(4σ)]^(1/4)`, `S = 1361/d²` | `teqK()` |

## 4) Adding a station

1. Copy the closest station file to `station-11-your-name.js`.
2. Change `id`, `num` (11) and all text; keep the required fields.
3. Write `init(api)`: constants → metrics → controls → `draw()` → `api.anim`.
4. Add your source to `SOURCES.md`.
5. `node build.mjs`, then test every slider, every button, and a narrow window.

## 5) Build and test

```bash
node build.mjs            # produces Strange-Facts-Lab.html
```

Quick check: open the file in Chrome, walk the stations with the arrow keys, switch language,
narrow the window to a phone width. A JavaScript error shows in the console and stops one station
only.

## 6) Honesty rules baked into the code

- Every station sets `schematic: true`, so the "schematic" badge is always visible.
- Every teaching model (kill fractions in resistance, the single-layer atmosphere in Rayleigh, the
  greenhouse offset in Venus) is labelled as a model both on screen and in `SOURCES.md`.
- Every number has a source in `SOURCES.md`, and the source itself is printed under the station.
