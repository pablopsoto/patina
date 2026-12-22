<a href="https://patina.pablopsoto.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/hero-dark.jpg">
    <img src="docs/hero-light.jpg" alt="Patina: React components that move" width="100%">
  </picture>
</a>

# Patina

Free React components for the moments people notice: buttons that answer, cards that catch the light, lists that slide into place. 40 pieces in 7 packs, each one a single file you own.

**Live demos:** https://patina.pablopsoto.dev

<table>
  <tr>
    <td width="50%"><a href="https://patina.pablopsoto.dev/cursor/#holo-card"><img src="docs/holo-card.webp" alt="A metal member card tilting toward the pointer" width="100%"></a><br><b>Holo card</b></td>
    <td width="50%"><a href="https://patina.pablopsoto.dev/micro/#live-pill"><img src="docs/live-pill.webp" alt="A black pill changing shape for an upload, a call and a song" width="100%"></a><br><b>Live pill</b></td>
  </tr>
  <tr>
    <td width="50%"><a href="https://patina.pablopsoto.dev/cursor/#glass-lens"><img src="docs/glass-lens.webp" alt="A glass lens magnifying a painting" width="100%"></a><br><b>Glass lens</b></td>
    <td width="50%"><a href="https://patina.pablopsoto.dev/cursor/#dock"><img src="docs/dock.webp" alt="Icons swelling under the pointer" width="100%"></a><br><b>Dock</b></td>
  </tr>
  <tr>
    <td width="50%"><a href="https://patina.pablopsoto.dev/data/#morph-chart"><img src="docs/morph-chart.webp" alt="A line chart bending from one period into the next" width="100%"></a><br><b>Morphing chart</b></td>
    <td width="50%"><a href="https://patina.pablopsoto.dev/cursor/#compare-slider"><img src="docs/compare-slider.webp" alt="A divider dragged between a dull and a clean painting" width="100%"></a><br><b>Compare slider</b></td>
  </tr>
</table>

## Three ways to take a piece

Every piece on the site has the same three options under its demo.

1. **Install it** with the shadcn CLI. The files land in `components/patina` in your project:

   ```sh
   npx shadcn@latest add https://patina.pablopsoto.dev/r/holo-card.json
   ```

   To use the short form, `npx shadcn@latest add @patina/holo-card`, add the collection once to your `components.json`:

   ```json
   "registries": { "@patina": "https://patina.pablopsoto.dev/r/{name}.json" }
   ```

2. **Copy the code.** Each piece is one `.tsx` file, sometimes with a small helper. They need React 19 and nothing else: no Tailwind, no animation library. The sources are in [`registry/`](registry).

3. **Copy the prompt** and paste it into Claude, ChatGPT or Cursor to have the piece built in your own codebase and style.

## What's inside

### Cursor and hover

| Piece | What it does |
|---|---|
| [Holo card](https://patina.pablopsoto.dev/cursor/#holo-card) | A card that tilts toward the pointer like a real object. Metal, engraving, holograms and foil each catch the light in their own way, as on a premium bank or member card. |
| [Spotlight card](https://patina.pablopsoto.dev/cursor/#spotlight-card) | Cards lit by the pointer. The edge lights up before the pointer arrives, so in a grid the light seems to travel from card to card. |
| [Glass lens](https://patina.pablopsoto.dev/cursor/#glass-lens) | A round glass lens that trails the pointer over an image, magnifying it and bending the edges like real glass. |
| [Magnetic](https://patina.pablopsoto.dev/cursor/#magnetic) | Buttons that lean toward the pointer, and a cursor for the area that stretches into the shape of whatever it's over and hugs it, then lets go. |
| [Dock](https://patina.pablopsoto.dev/cursor/#dock) | A row of icons that swell under the pointer like a lens passing over them, while their neighbours make room. Icons hop when pressed and keep a dot while they're open. |
| [Compare slider](https://patina.pablopsoto.dev/cursor/#compare-slider) | Two versions of the same thing with a bead of glass between them. Drag anywhere and it stays under your finger; it nudges itself once so people know it moves. |

### Micro-interactions

| Piece | What it does |
|---|---|
| [Live pill](https://patina.pablopsoto.dev/micro/#live-pill) | A black pill at the top of the page that changes shape to fit what's happening: an upload, a call, a song. The old content blurs out, the new one comes into focus, and a press opens the details. |
| [Morph button](https://patina.pablopsoto.dev/micro/#morph-button) | A button that shows its own progress without changing size: the label rolls into a spinner, then a tick drawn on a wash of green with a burst of sparks. |
| [Toast stack](https://patina.pablopsoto.dev/micro/#toast-stack) | Notices that pile up neatly in a corner, fan out when you hover them, and can be swiped away. |
| [Hold to confirm](https://patina.pablopsoto.dev/micro/#hold-to-confirm) | For actions you can't undo: hold it and a fill sweeps across, trembling near the end. When it completes, the label turns into a bin that swallows the item. |
| [Copy button](https://patina.pablopsoto.dev/micro/#copy-button) | Copies text and answers: the two sheets of the icon slide together and fold into a tick, Copy rolls up into Copied without the button changing width, and a ring pulses once. |
| [Scrub number](https://patina.pablopsoto.dev/micro/#scrub-number) | A number field you can drag, like in design tools. A handle with arrows nudges sideways to say so, and a ruler slides under the value like a dial. |
| [Squish switch](https://patina.pablopsoto.dev/micro/#squish-switch) | A toggle whose knob stretches while you press it and springs across; the colour floods out from under it the cross inside swings into a tick, and drops splash off the end it lands on. |
| [Code input](https://patina.pablopsoto.dev/micro/#code-input) | A verification code field: digits drop into their boxes, a wave runs along them while the code is checked, and they pop green and close into one bar, or shake and fall out when it's wrong. |

### Text effects

| Piece | What it does |
|---|---|
| [Proximity type](https://patina.pablopsoto.dev/text/#proximity-type) | A headline whose letters get bolder and wider as the pointer comes near, like a magnifying glass for weight. |
| [Scramble text](https://patina.pablopsoto.dev/text/#scramble-text) | Text that decodes letter by letter out of random symbols, when it scrolls into view or when you hover it. |
| [Blur reveal](https://patina.pablopsoto.dev/text/#blur-reveal) | A sentence that comes into focus word by word: tied to the scroll, so each word sharpens and tips upright as you read down, or played once when it arrives. |
| [Split-flap display](https://patina.pablopsoto.dev/text/#split-flap) | A departure board: each letter flips through the alphabet until it reaches the new word. |

### Backgrounds and textures

| Piece | What it does |
|---|---|
| [Halftone field](https://patina.pablopsoto.dev/backgrounds/#halftone-field) | Drifting smoke printed as halftone dots in two overprinting inks, like a risograph. The dots swell where the pointer goes. |
| [Mesh gradient](https://patina.pablopsoto.dev/backgrounds/#mesh-gradient) | Four colours drifting into each other like ink in water, with a touch of grain so it never looks flat. |
| [Film grain](https://patina.pablopsoto.dev/backgrounds/#film-grain) | A layer of moving grain over anything, so flat colours look printed or filmed. No canvas, just SVG and CSS. |
| [ASCII image](https://patina.pablopsoto.dev/backgrounds/#ascii-image) | Any picture redrawn in characters picked by brightness, with the real image showing through a circle under the pointer. |

### Transitions

| Piece | What it does |
|---|---|
| [Theme reveal](https://patina.pablopsoto.dev/transitions/#theme-reveal) | A light and dark switch where the new theme spreads out from the button in a growing circle. Try the one at the top of this page. |
| [Sliding tabs](https://patina.pablopsoto.dev/transitions/#sliding-tabs) | Tabs whose highlight stretches over to the next one instead of jumping, with a glint as it lands, icons that hop, and content that slides in from that side. |
| [Expand card](https://patina.pablopsoto.dev/transitions/#expand-card) | A card that grows out of its place in the grid into a full panel, and folds back into the same spot, without ever stretching the picture. |
| [Accordion](https://patina.pablopsoto.dev/transitions/#accordion) | The open panel lifts off the list into a card: it opens to its real height with a soft spring, the plus spins into a minus, and the blocks inside rise in one after another. |
| [Pop dialog](https://patina.pablopsoto.dev/transitions/#pop-dialog) | A dialog born from its button: the button stretches, keeping its colour and rounded corners, and becomes the dialog. Closing folds it back in. |
| [Command palette](https://patina.pablopsoto.dev/transitions/#command-palette) | A ⌘K menu that drops in from the top: results re-sort as you type and slide to their new places, the letters you typed light up, and one highlight glides to the active row. |
| [Bottom sheet](https://patina.pablopsoto.dev/transitions/#bottom-sheet) | A panel that slides up from the bottom and rests at a few heights. Drag it and it follows the finger, stretches past the top, and a flick carries it to the next height or closes it. |

### Data in motion

| Piece | What it does |
|---|---|
| [Morphing chart](https://patina.pablopsoto.dev/data/#morph-chart) | A line chart that bends from one period into the next instead of being redrawn, even with a different number of points. Slide along it and the figure above rolls to each value. |
| [Leaderboard](https://patina.pablopsoto.dev/data/#leaderboard) | A ranking that updates live: rows slide past each other, scores roll, and a small arrow says how many places each one moved. |
| [Animated table](https://patina.pablopsoto.dev/data/#animated-table) | A sortable table whose rows slide to their new place, fade out when filtered, and light up the cells that just changed. |
| [Bar race](https://patina.pablopsoto.dev/data/#bar-race) | A horizontal bar chart for live numbers: bars grow, shrink and overtake each other instead of being redrawn. |
| [Number ticker](https://patina.pablopsoto.dev/data/#number-ticker) | A number whose digits roll to their new value, like a scoreboard. It flashes green when it rises and red when it falls. Works with currency, percentages and any locale. |
| [Live feed](https://patina.pablopsoto.dev/data/#live-feed) | A stream of events where new ones arrive at the top and push the rest down. Events of the same kind in a row stack into one card with a count that bumps, and a click fans the stack open. |
| [Sortable list](https://patina.pablopsoto.dev/data/#sortable-list) | A list you reorder by dragging: the item you hold lifts off the page and follows your finger, and the others slide out of its way. The keyboard works too. |

### Scroll

| Piece | What it does |
|---|---|
| [Scroll words](https://patina.pablopsoto.dev/scroll/#scroll-words) | A paragraph whose words light up one by one as you scroll through it, and dim again if you scroll back. |
| [Stacking cards](https://patina.pablopsoto.dev/scroll/#stacking-cards) | Cards that pin to the top as you scroll and pile up, the ones underneath shrinking back and darkening. |
| [Horizontal scroll](https://patina.pablopsoto.dev/scroll/#horizontal-scroll) | A row of panels that slides sideways while you scroll down: the section pins and the track moves across. |
| [Reading progress](https://patina.pablopsoto.dev/scroll/#reading-progress) | A thin bar that fills as you read an article, with a label that counts down the minutes left. It measures the article, not the page. |

## How they're built

- React 19 and TypeScript, no dependencies. Each component brings its own CSS, added to the page once.
- Colours come from CSS variables with sensible defaults, and `light-dark()` handles both themes.
- Motion uses transforms and opacity, and every piece respects `prefers-reduced-motion`.
- Keyboard and screen readers are part of each piece, not an afterthought.

## Run the site locally

```sh
npm install
npm run dev     # the site, with every demo
npm run build   # also writes the shadcn registry to dist/r/
```

`registry/catalog.ts` describes every piece: its pitch, files and prompt. `vite.config.ts` turns it into the registry items served at `/r/<name>.json`.

## Credits

Paintings in the demos are public domain, from the open collections of the [National Gallery of Art](https://www.nga.gov/open-access-images.html) and the [Finnish National Gallery](https://www.kansallisgalleria.fi/en).

## Licence

[MIT](LICENSE). Use the pieces in any project, commercial or not.

Made by [Pablo Pérez](https://pablopsoto.dev).
