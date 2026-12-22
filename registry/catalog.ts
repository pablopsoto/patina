// What the site shows for each component, grouped in packs, and what goes into its install file.

export type Entry = {
  name: string
  title: string
  /** One sentence: what it does. */
  pitch: string
  /** Where people use it. */
  uses: string[]
  /** The component's own file first, then the files it needs. */
  files: string[]
  /** A prompt that gets an AI assistant to build the same thing, and adapt it. */
  prompt: string
}


export type Pack = {
  id: string
  title: string
  /** One or two sentences under the pack's title. */
  line: string
  entries: Entry[]
}

const BASE = `Use React and TypeScript, no animation library. Animate with the FLIP technique and the Web Animations API: measure each item's position before and after the update with getBoundingClientRect (relative to the parent, so scrolling doesn't count), then animate a transform from the old position to none. Give every item a stable key and never animate by index. Respect prefers-reduced-motion by skipping the movement. Use tabular numbers so digits don't shift.`


const REACT = `Use React and TypeScript with no animation library and no other dependencies. Respect prefers-reduced-motion.`
const GL = `Render it with a small WebGL fragment shader on a full-size <canvas> (one fullscreen triangle, uniforms for resolution, time and an eased pointer position). Cap the device pixel ratio at 2, pause the loop when the canvas is off screen (IntersectionObserver) or the tab is hidden, and draw a single still frame for prefers-reduced-motion. No three.js or other library.`
const SCROLL = `Find the nearest scrollable ancestor (overflow-y auto or scroll), falling back to the window, so it works inside a scrolling panel as well as on the page. Read positions with getBoundingClientRect in a requestAnimationFrame callback triggered by passive scroll listeners, and write only transforms and opacity.`

const ALL: Pack[] = [
  {
    id: "data",
    title: "Data in motion",
    line: "Rankings, tables, lists and numbers that change while people are watching. Rows slide to their new place and digits roll, so nobody loses track.",
    entries: [
      {
        name: "morph-chart",
        title: "Morphing chart",
        pitch: "A line chart that bends from one period into the next instead of being redrawn, even with a different number of points. Slide along it and the figure above rolls to each value.",
        uses: ["Sales, traffic and usage dashboards", "Prices and portfolios", "Health and fitness trends"],
        files: ["morph-chart.tsx", "number-ticker.tsx"],
        prompt: `Build a React <MorphChart points={[{ label, value }]} label format? locale? height? /> component: a single-line chart with a soft gradient underneath, drawn in SVG with no chart library. Use React and TypeScript, and respect prefers-reduced-motion.
Turn the points into a smooth curve that never overshoots them (monotone cubic interpolation) and sample it at 160 fixed positions, as heights from 0 to 100. Because every shape has the same number of samples, any two can blend: when the points change, interpolate each sample from where it is now to its new height with an ease-out over 750 ms, starting the left ones slightly earlier so the change travels along the line as a wave. Write the path with setAttribute in requestAnimationFrame, and let a new change start from the current shape. Use a viewBox of 0 0 100 100 with preserveAspectRatio="none" and vector-effect: non-scaling-stroke, so it fits any width without measuring. The scale starts at zero, with round steps and three or four hairlines labelled in compact notation on the right. The dot rests on the last point; moving the pointer glides it to the nearest one, and the large figure above rolls digit by digit to that value. The plot is a focusable role="slider" with arrow keys and aria-valuetext, and a visually hidden table holds every value.`,
      },
      {
        name: "leaderboard",
        title: "Leaderboard",
        pitch: "A ranking that updates live: rows slide past each other, scores roll, and a small arrow says how many places each one moved.",
        uses: ["Sales and support dashboards", "Game and quiz scores", "Top products, pages or customers"],
        files: ["leaderboard.tsx", "number-ticker.tsx", "use-flip.ts"],
        prompt: `Build a React <Leaderboard rows={[{ id, name, score, detail? }]} /> component that stays sorted by score while the data changes. ${BASE}
    When a row overtakes another, it should slide past it rather than jump. Keep it quiet: no row backgrounds, only hairlines between rows, and neutral colours. Show the rank, an optional avatar, the name, the score and, on the right, how many places the row moved since the order last changed (↑2 or ↓1, in neutral ink). Keep those arrows until the order changes again. When a score goes up, a faint grey wash passes over the row and the number turns green for a second. Scores should roll to their new value digit by digit, like a scoreboard, while screen readers get the plain number.`,
      },
      {
        name: "animated-table",
        title: "Animated table",
        pitch: "A sortable table whose rows slide to their new place, fade out when filtered, and light up the cells that just changed.",
        uses: ["Admin panels and back offices", "Pricing and stock tables", "Any table that refreshes on its own"],
        files: ["animated-table.tsx", "use-flip.ts"],
        prompt: `Build a generic React <AnimatedTable rows columns rowKey filter? initialSort? /> component. ${BASE}
    Headers are buttons that sort by that column (numbers descending first, text ascending), with aria-sort set. When the order changes, rows slide to their new place. Rows that stop passing the filter fade out over 250 ms before they are removed, and the rest close the gap smoothly. When a cell's value changes between renders, give it a yellow background that fades out over about a second. Keep it a real <table> so it stays accessible.`,
      },
      {
        name: "bar-race",
        title: "Bar race",
        pitch: "A horizontal bar chart for live numbers: bars grow, shrink and overtake each other instead of being redrawn.",
        uses: ["Live votes and polls", "Traffic by country or channel", "Budgets and usage that change during the day"],
        files: ["bar-race.tsx", "number-ticker.tsx", "use-flip.ts"],
        prompt: `Build a React <BarRace bars={[{ id, label, value, color? }]} limit? /> component: a horizontal bar chart, biggest first, for values that change live. ${BASE}
    Bar widths animate with a CSS transition; when the order changes, the rows slide past each other with FLIP. Bars are rounded pills with a soft gradient and a highlight along the top. Each id keeps the same colour wherever it ranks (derive it from a hash of the id). The value sits at the end of each bar and rolls digit by digit to its new number.`,
      },
      {
        name: "number-ticker",
        title: "Number ticker",
        pitch: "A number whose digits roll to their new value, like a scoreboard. It flashes green when it rises and red when it falls. Works with currency, percentages and any locale.",
        uses: ["Revenue and KPI cards", "Counters and stock prices", "Anything that ticks up while people watch"],
        files: ["number-ticker.tsx"],
        prompt: `Build a React <NumberTicker value format? locale? /> component. Format the number with Intl.NumberFormat, then render every digit as a column of 0–9 clipped to one line and moved with translateY(-digit * 10%) and a CSS transition, so each digit rolls to its new value. Separators and symbols stay still. Key the digit columns by their position counted from the right, so units stay units when the number grows. Turn the number green for about a second when it rises and red when it falls, then fade back. Use tabular numbers, give screen readers the plain formatted number, and turn the transition off for prefers-reduced-motion.`,
      },
      {
        name: "live-feed",
        title: "Live feed",
        pitch: "A stream of events where new ones arrive at the top and push the rest down. Events of the same kind in a row stack into one card with a count that bumps, and a click fans the stack open.",
        uses: ["Orders, sign-ups and alerts", "Activity logs and audit trails", "Notifications inside a dashboard"],
        files: ["live-feed.tsx", "use-flip.ts"],
        prompt: `Build a React <LiveFeed items={[{ id, content, time?, group? }]} limit summary? /> component for a stream of events, newest first. ${BASE}
Group consecutive items with the same group into one row; key the row by its oldest item so it keeps its place as it grows. A row with more than one item is a stack: two slightly darker cards peek out underneath (pseudo-elements), it shows summary(group, count) and a count badge that bumps (scale 1.35 and back) each time it grows, and clicking it opens a list of its items with a grid-template-rows 0fr to 1fr transition while the peeking cards fold away. New rows fade in at the top while the others slide down; rows that are new or have grown get a yellow background that fades out. Make screen-reader announcements optional, off by default.`,
      },
      {
        name: "sortable-list",
        title: "Sortable list",
        pitch: "A list you reorder by dragging: the item you hold lifts off the page and follows your finger, and the others slide out of its way. The keyboard works too.",
        uses: ["Priorities, playlists and to-dos", "Ordering steps, slides or sections", "Ranking and voting"],
        files: ["sortable-list.tsx", "use-flip.ts"],
        prompt: `Build a React <SortableList items={[{ id, label, content }]} onReorder={(ids) => …} /> component with no drag-and-drop library. ${BASE}
Each row has a grip button that starts the drag on pointerdown (setPointerCapture, touch-action: none). While dragging, the held row lifts (scale 1.03, rotate −1deg, a deep shadow) and sits wherever the pointer is: its transform is the pointer's y minus where you grabbed it minus the row's offsetTop. Work out its new index from how many of the other rows have their middle above the held row's middle (use offsetTop, which ignores transforms), and reorder the state when it changes, so the others slide to their new places with FLIP; leave the held row out of that animation. On release, animate it from where it is into its slot and call onReorder. Keyboard: Space on a grip picks it up, arrow keys move it, Space drops, Escape puts it back, and an aria-live region says what happened.`,
      }
    ],
  },
  {
    id: "micro",
    title: "Micro-interactions",
    line: "Buttons, switches and notices that answer every press. Small, physical, and the pieces people notice without knowing why.",
    entries: [
      {
        name: "live-pill",
        title: "Live pill",
        pitch: "A black pill at the top of the page that changes shape to fit what's happening: an upload, a call, a song. The old content blurs out, the new one comes into focus, and a press opens the details.",
        uses: ["Uploads, exports and background jobs", "Calls, timers and music players", "Saved, copied and offline notices"],
        files: ["live-pill.tsx"],
        prompt: `Build a React <LivePill notice={{ id, title, text?, icon?, tone?, progress?, end?, details? } | null} idle contained? /> component. ${REACT}
It is one black rounded shell, centred at the top, that springs to a new width and height for each notice. Render each notice as its own layer with width: max-content, absolutely positioned and centred in the shell; measure the current layer with a ResizeObserver and set the shell's size from it, with a CSS transition whose easing is a spring written with linear(). That way text never stretches. A new id makes a new layer: the old one blurs and shrinks out in 200 ms while the new one comes into focus 80 ms later. The same id only updates in place, so progress can tick without replaying anything. Success and error draw a tick or an exclamation mark with stroke-dashoffset. Progress is a small ring. If there are details, the row is a button with aria-expanded and the shell grows to show them; Escape closes them. With no notice it shows the idle content, or shrinks away. Announce the title and text in a role="status" region, but not every progress step.`,
      },
      {
        name: "morph-button",
        title: "Morph button",
        pitch: "A button that shows its own progress without changing size: the label rolls into a spinner, then a tick drawn on a wash of green with a burst of sparks.",
        uses: ["Save, send and publish buttons", "Forms that talk to a server", "Anything people press and then wonder if it worked"],
        files: ["morph-button.tsx"],
        prompt: `Build a React <MorphButton onAction={() => Promise} loading="Saving" done="Saved" error="Try again"> component. ${REACT}
The button has four states (idle, loading, done, error) and must never change size, so nothing around it moves: render all four labels in the same CSS grid cell (grid-area: 1 / 1), so the button is as wide as the longest one, and show only the current one.
Switching state rolls the labels: the old one slides up and blurs out, the new one rises from below with a slight overshoot. While loading, a spinner sits next to the text and a diagonal sheen sweeps across the button again and again. On success, a circle of green grows from the centre to fill the button (a pseudo-element scaled from 0), a check mark draws itself with stroke-dashoffset, and ten small dots burst outward from the button and fade. On error, the same wash in red and one quick sideways shake. After about 1.8 s it goes back to idle, with the label and the colour fading at the same pace so nothing lingers. Disable it while loading and announce states with aria-live.`,
      },
      {
        name: "toast-stack",
        title: "Toast stack",
        pitch: "Notices that pile up neatly in a corner, fan out when you hover them, and can be swiped away.",
        uses: ["Saved, copied and undo messages", "Background jobs that finish later", "Errors that shouldn't block the page"],
        files: ["toast-stack.tsx"],
        prompt: `Build a toast system for React: a function toast(title, { text?, tone?, icon? }) callable from anywhere, and a <Toaster /> component placed once in the app. ${REACT} Keep the list in a tiny module-level store read with useSyncExternalStore.
Toasts stack in a corner (or bottom centre, with a position prop) like a deck: the newest in front, the older ones peeking out above it, slightly smaller, with their content hidden so only their edges show; only three show. Give each tone its own colour (success, error, default), used for a rounded icon badge, a thin line along the top edge, a faint glow in the corner and a hairline at the bottom that runs out with the time left. Show a dismiss button on hover. Hovering the stack fans them out into a full list and pauses their timers. New toasts slide up from below with a spring. Each can be dragged right to dismiss: it follows the pointer, and past a threshold it flies off, otherwise it springs back. They leave on their own after 4.5 s. Use role="status" and aria-live so screen readers read them.`,
      },
      {
        name: "hold-to-confirm",
        title: "Hold to confirm",
        pitch: "For actions you can't undo: hold it and a fill sweeps across, trembling near the end. When it completes, the label turns into a bin that swallows the item.",
        uses: ["Delete account, delete project", "Send to everyone", "Any irreversible action that today needs a modal"],
        files: ["hold-to-confirm.tsx"],
        prompt: `Build a React <HoldToConfirm onConfirm duration={1400}>Delete project</HoldToConfirm> button. ${REACT}
Its size must never change: put the label and the done state in the same grid cell. Pressing and holding fills the button from left to right with a darker layer that has a soft bright leading edge (scaleX from 0 to 1, linear, over duration). After about half the time the button starts to tremble by a pixel, faster tension as it nears the end. Releasing early drains the fill back and nothing happens.
When it completes, call onConfirm, slide the label up and out and bring in an SVG bin: its lid tips open (about 24 degrees, so it stays inside the button), a small sheet of paper drops in from above, the lid shuts and the bin squashes and wobbles once, as if it swallowed it. Two seconds later it goes back to normal. Support mouse and touch (pointer events) and holding Space or Enter, and announce the result in an aria-live region.`,
      },
      {
        name: "copy-button",
        title: "Copy button",
        pitch: "Copies text and answers: the two sheets of the icon slide together and fold into a tick, Copy rolls up into Copied without the button changing width, and a ring pulses once.",
        uses: ["Code blocks and API keys", "Share links and invite codes", "Order numbers and addresses"],
        files: ["copy-button.tsx"],
        prompt: `Build a React <CopyButton text label="Copy" doneLabel="Copied" iconOnly? onCopy? /> pill button. ${REACT}
Copy with navigator.clipboard.writeText. The icon is one SVG: a back sheet, a front sheet and a check path. On success the back sheet slides onto the front one and fades, the front one scales down and fades, and the check draws itself with stroke-dashoffset. Both labels sit in one CSS grid cell so the button never changes width; the old one rolls up and out, the new one rolls up from below. The button's edge turns green and a ring pulses outward once (box-shadow keyframes). Call onCopy so the page can answer too, for example with a band of green light that runs across the whole field. After 1.6 s it rolls back. Announce the change with aria-live.`,
      },
      {
        name: "scrub-number",
        title: "Scrub number",
        pitch: "A number field you can drag, like in design tools. A handle with arrows nudges sideways to say so, and a ruler slides under the value like a dial.",
        uses: ["Settings and editors", "Sizes, angles and opacity", "Any number people tweak until it looks right"],
        files: ["scrub-number.tsx"],
        prompt: `Build a React <ScrubNumber label value onChange min max step unit? /> input, like the number fields in Figma or Blender. ${REACT}
Make the drag handle obvious: before the label, a small round badge with a left-and-right arrow icon that gently nudges sideways in a loop until the field is used for the first time; on hover the whole handle fills with the accent colour. Dragging the handle horizontally changes the value (one step per few pixels, ten times faster with Shift, ten times finer with Alt), with pointer capture and an ew-resize cursor everywhere while dragging. Dragging must never focus the input or select any text, so don't wrap the handle in a <label>.
Along the bottom of the field draw a ruler of small and big ticks (two repeating gradients) whose background-position moves with the value, so it feels like turning a dial. The number is a normal text input: typing and Enter commits, arrow keys step it, invalid text snaps back. Clamp, round to the step, and use tabular numbers.`,
      },
      {
        name: "squish-switch",
        title: "Squish switch",
        pitch: "A toggle whose knob stretches while you press it and springs across; the colour floods out from under it the cross inside swings into a tick, and drops splash off the end it lands on.",
        uses: ["Settings pages", "Dark mode and notification toggles", "Any on/off that should feel physical"],
        files: ["squish-switch.tsx"],
        prompt: `Build a React <SquishSwitch checked onChange label /> toggle switch. ${REACT}
Use a <button role="switch" aria-checked>. The knob moves with a spring: a CSS linear() easing that overshoots slightly and settles. While pressed (:active) the knob stretches wider toward the side it will travel to, like a drop of liquid. The "on" colour doesn't fade in: a pseudo-element grows as a clip-path circle from where the knob ends up. Inside the knob, two small rounded bars form a grey cross when off; when on they rotate and resize (transforms only, with the same spring) into a check mark in the track's colour. When the knob lands, squash it briefly against that end and throw a ring and seven small drops outward from it. Keep a visible focus ring and a 44px touch target.`,
      },
      {
        name: "code-input",
        title: "Code input",
        pitch: "A verification code field: digits drop into their boxes, a wave runs along them while the code is checked, and they pop green and close into one bar, or shake and fall out when it's wrong.",
        uses: ["Sign-in and two-factor codes", "Email and phone verification", "Invite and voucher codes"],
        files: ["code-input.tsx"],
        prompt: `Build a React <CodeInput length={6} onComplete={(code) => Promise<boolean>} /> component. ${REACT}
Use one real <input inputMode="numeric" autoComplete="one-time-code"> laid invisibly over the boxes, so typing, pasting and the phone's code suggestion all work; keep only digits. Draw one box per digit; the box you're on gets an accent ring and a blinking caret. Each new digit drops in from above with a slight blur and an overshooting spring. When all boxes are full, call onComplete and, while it runs, play a wave: each box rises 6 px and falls with a 90 ms stagger. If it resolves true, the boxes pop to a bright green one after another with a glow, close ranks into a single bar, a band of light runs across them, and a tick with "Verified" draws itself below. If false, the row shakes, the edges turn red and the digits fall out with a small random rotation, then it clears and refocuses. Announce checking, accepted and wrong in an aria-live region.`,
      },
    ],
  },
  {
    id: "text",
    title: "Text effects",
    line: "Headlines with a bit of life in them. Type that decodes, sharpens, flips and leans toward the pointer.",
    entries: [
      {
        name: "proximity-type",
        title: "Proximity type",
        pitch: "A headline whose letters get bolder and wider as the pointer comes near, like a magnifying glass for weight.",
        uses: ["Portfolio and landing page headlines", "Big numbers in a hero", "Anywhere type is the picture"],
        files: ["proximity-type.tsx"],
        prompt: `Build a React <ProximityType text weight={[300, 800]} stretch={[75, 125]} radius={160} /> heading. ${REACT} It needs a variable font with a weight axis (and a width axis for stretch).
Split the text into letter spans; screen readers get the whole text through aria-label. On pointermove, measure the distance from the pointer to each letter's centre; letters within radius move toward the heavier weight and wider stretch, with a smooth falloff (1 − d/r)². Ease each letter toward its target on every animation frame so the change ripples instead of snapping, and stop the loop once everything has settled. Set font-variation-settings or font-weight and font-stretch per letter.`,
      },
      {
        name: "scramble-text",
        title: "Scramble text",
        pitch: "Text that decodes letter by letter out of random symbols, when it scrolls into view or when you hover it.",
        uses: ["Tech and security headlines", "Hover states on navigation", "Loading and reveal moments"],
        files: ["scramble-text.tsx"],
        prompt: `Build a React <ScrambleText text trigger="view" | "hover" | "mount" duration={900} /> component. ${REACT}
When triggered, each character starts as a random glyph from a set like "!<>-_\\/[]{}=+*^?#" and keeps changing every frame until it locks into the real letter. Letters lock from left to right over the duration, each with a little random delay so it doesn't look mechanical. Spaces stay spaces. Use a monospace or tabular font so the width doesn't jitter, keep the real text in aria-label, and start on IntersectionObserver for "view".`,
      },
      {
        name: "blur-reveal",
        title: "Blur reveal",
        pitch: "A sentence that comes into focus word by word: tied to the scroll, so each word sharpens and tips upright as you read down, or played once when it arrives.",
        uses: ["Hero headlines and quotes", "Section intros", "Manifestos and launch pages"],
        files: ["blur-reveal.tsx", "scroll-parent.ts"],
        prompt: `Build a React <BlurReveal text mode="scroll" | "enter" by="word" | "letter" as="h2" /> component. ${REACT} ${SCROLL}
Split the text into words (or letters), each an inline-block span, and keep the full text for screen readers. In "scroll" mode, compute the element's progress p through the view (0 when its top is at 90% of the view height, 1 when its bottom reaches 45%) and give each word its own progress clamp((p × (n + 3) − i) / 3), written to a --p custom property. CSS maps --p to opacity (.12 to 1), blur (8px to 0), a small rise and a rotateX from 50deg to 0 under a 600px perspective, so words tip upright as they sharpen, and blur again when you scroll back. In "enter" mode, play the same change once with a 60 ms stagger when the element is well in view (IntersectionObserver, threshold 0.9).`,
      },
      {
        name: "split-flap",
        title: "Split-flap display",
        pitch: "A departure board: each letter flips through the alphabet until it reaches the new word.",
        uses: ["Status boards and countdowns", "Event and travel pages", "Retro dashboards"],
        files: ["split-flap.tsx"],
        prompt: `Build a React <SplitFlap text length? speed={55} /> component that looks like an airport split-flap board. ${REACT}
Each cell shows one character on a dark card split by a thin horizontal line. When text changes, every cell steps through the fixed sequence " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-" one character at a time (one step every speed ms) until it reaches its target. Each step animates a top half-card falling down around the middle line (rotateX from 0 to -90 deg with perspective) revealing the next character. Pad the text to length so the board width stays fixed, and give screen readers the final text only.`,
      },
    ],
  },
  {
    id: "backgrounds",
    title: "Backgrounds and textures",
    line: "Surfaces with grain, ink and light. Shaders that breathe behind a hero, and textures that take the digital shine off a page.",
    entries: [
      {
        name: "halftone-field",
        title: "Halftone field",
        pitch: "Drifting smoke printed as halftone dots in two overprinting inks, like a risograph. The dots swell where the pointer goes.",
        uses: ["Hero backgrounds", "Covers for portfolios and studios", "Loading and empty states"],
        files: ["halftone-field.tsx", "shader-canvas.tsx"],
        prompt: `Build a React <HalftoneField inks={["#1d4ed8", "#ff4f8b"]} paper="#f4efe4" cell={12} /> background. ${GL}
In the shader, make soft moving smoke with value-noise fbm, domain-warped and drifting slowly, and brighter around the pointer. Print it as a halftone: rotate the pixel coordinates by a screen angle, split them into cells of cell px (times the device pixel ratio), sample the tone at each cell's centre and draw a round dot whose radius grows with the square root of the tone, antialiased over about a pixel. With a second ink, run a second screen at another angle with a slightly different field and a pixel or two out of register, and multiply both inks onto the paper colour, so overlaps mix like real ink.`,
      },
      {
        name: "mesh-gradient",
        title: "Mesh gradient",
        pitch: "Four colours drifting into each other like ink in water, with a touch of grain so it never looks flat.",
        uses: ["Hero and pricing backgrounds", "Brand cards and covers", "Music and event pages"],
        files: ["mesh-gradient.tsx", "shader-canvas.tsx"],
        prompt: `Build a React <MeshGradient colors={[a, b, c, d]} speed grain /> background. ${GL}
Place four colour points that orbit slowly on different Lissajous paths. For each pixel, blend the four colours with inverse-distance weights (raised to a power around 2.5 so each colour keeps its own area), warp the coordinates gently with low-frequency sine noise so the edges curl, and add a little per-pixel animated grain at the end so it never bands.`,
      },
      {
        name: "film-grain",
        title: "Film grain",
        pitch: "A layer of moving grain over anything, so flat colours look printed or filmed. No canvas, just SVG and CSS.",
        uses: ["Over photos and gradients", "Editorial and fashion sites", "Taking the digital shine off a page"],
        files: ["film-grain.tsx"],
        prompt: `Build a React <FilmGrain opacity={0.12} frequency={0.8} animated /> overlay, no canvas. ${REACT}
Generate a 240×240 SVG with an feTurbulence (fractalNoise) filter and turn it into a data URI with encodeURIComponent. Put it as a repeating background on an absolutely positioned, pointer-events: none layer that covers its parent (or the whole screen when fixed) with mix-blend-mode: overlay. To animate it, move the background in a few steps with a steps() animation so the grain flickers like film instead of sliding.`,
      },
      {
        name: "ascii-image",
        title: "ASCII image",
        pitch: "Any picture redrawn in characters picked by brightness, with the real image showing through a circle under the pointer.",
        uses: ["Developer portfolios", "Album covers and posters", "Retro or terminal themes"],
        files: ["ascii-image.tsx"],
        prompt: `Build a React <AsciiImage src ramp=" .:-=+*#%@" cell={9} color reveal={110} /> component with canvas 2D. ${REACT}
Draw the image once into a small offscreen canvas with one pixel per character cell and read its pixels. Then draw a character for each cell on the visible canvas: pick it from the ramp by brightness, and colour it with that cell's colour (or a fixed ink). Inside a circle of radius reveal around the pointer, draw the real image instead, clipped to the circle, so it looks like looking through the ASCII. Redraw only on pointer move and resize.`,
      },
    ],
  },
  {
    id: "cursor",
    title: "Cursor and hover",
    line: "Things that notice the pointer. Light that follows it, glass that bends what's under it, and foil that catches it.",
    entries: [
      {
        name: "holo-card",
        title: "Holo card",
        pitch: "A card that tilts toward the pointer like a real object. Metal, engraving, holograms and foil each catch the light in their own way, as on a premium bank or member card.",
        uses: ["Bank, membership and loyalty cards", "Event passes and tickets", "Badges, rewards and collectibles"],
        files: ["holo-card.tsx"],
        prompt: `Build a React <HoloCard max={14}> component that turns its children into a holographic trading card. ${REACT}
On pointermove, set CSS variables on the card: --mx and --my (pointer position in %), --rx and --ry (tilt, up to max degrees) and --o (how lit it is, 0 to 1), eased toward their targets every animation frame so the card moves like it has weight; on leave they ease back to flat. The card uses perspective(1000px) rotateX(var(--rx)) rotateY(var(--ry)).
Any child marked data-holo gets its own foil in an ::after layer with mix-blend-mode: color-dodge whose background-position follows --mx and --my: "rainbow" is a repeating rainbow gradient over a fine diagonal line texture, "sparkle" is several layers of tiny radial dots moving at different speeds over a blue-violet gradient, "gold" is a narrow metallic band that slides across, "metal" is a broad band of light over a fine brushed grain with mix-blend-mode: overlay, and "etch" is a colour light that only shows through a mask you pass in --etch-mask, so engraved lines (a guilloché rosette, say) light up where the light falls. Over the whole card, a radial white glare at the pointer with mix-blend-mode: overlay. So the art, the frame and small details shine differently as the card turns. On touch screens with no hover, let the card sway slowly by itself while it is on screen.`,
      },
      {
        name: "spotlight-card",
        title: "Spotlight card",
        pitch: "Cards lit by the pointer. The edge lights up before the pointer arrives, so in a grid the light seems to travel from card to card.",
        uses: ["Feature grids and pricing plans", "Dashboards and link directories", "Light and dark themes alike"],
        files: ["spotlight-card.tsx"],
        prompt: `Build a React <SpotlightCard reach={140} hue?> wrapper, CSS-driven, that works on light and dark backgrounds (use light-dark() for its colours). ${REACT}
Listen to pointermove on the window, not the card, throttled with requestAnimationFrame. Set --x and --y on the card to the pointer's position relative to it, --in to 1 when the pointer is inside, and --near to 1 − distance/reach, where distance is from the pointer to the card's box (0 inside). ::before is a soft radial light on the surface, shown with --in. ::after is a brighter radial gradient in the card's hue fading into a second hue, masked to a 1.5px ring with mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0), shown with --near: so the edge starts to glow as the pointer approaches, and in a grid the light runs along the neighbouring cards.`,
      },
      {
        name: "glass-lens",
        title: "Glass lens",
        pitch: "A round glass lens that trails the pointer over an image, magnifying it and bending the edges like real glass.",
        uses: ["Product photos and art", "Maps and detailed images", "Hero images that invite a closer look"],
        files: ["glass-lens.tsx"],
        prompt: `Build a React <GlassLens src alt zoom={1.9} size={190} drift? /> image viewer. ${REACT}
Hide the cursor over the image and show a round lens that follows the pointer with a lag (ease 15% toward the target each frame) and grows in when entering. Inside the lens, show the same image as a background scaled by zoom and positioned so the point under the lens's centre lines up. Make it feel like glass: an SVG feDisplacementMap with a radial map bulges the middle outward, and inset shadows add a bright rim, a reddish edge on one side and a bluish one on the other for chromatic fringing. With drift, the lens wanders slowly over the picture along two out-of-step sine waves until a pointer arrives, only while it is on screen.`,
      },
      {
        name: "magnetic",
        title: "Magnetic",
        pitch: "Buttons that lean toward the pointer, and a cursor for the area that stretches into the shape of whatever it's over and hugs it, then lets go.",
        uses: ["Main calls to action", "Navigation on portfolio and agency sites", "Icon buttons and social links"],
        files: ["magnetic.tsx"],
        prompt: `Build two React components in one file. ${REACT}
1. <Magnetic strength={0.35} reach={90}> wraps a button. Listen to pointermove on the window. Within reach px of the element's box, the target offset is the distance from its centre to the pointer times strength; outside, zero. Move toward it with a damped spring (velocity += (target − x) × 0.12, velocity *= 0.78) so it overshoots a touch and settles; move the first child an extra 35% for depth. Mark the wrapper with data-magnetic.
2. <MagneticCursor> wraps an area and hides the native cursor inside it. It draws a small translucent dot that follows the pointer. Over anything marked data-snap or data-magnetic (use the button inside a Magnetic wrapper), the dot's target becomes that element's box plus 6px padding, with its border radius, leaning 12% toward the pointer. Animate x, y, width, height and radius with the same kind of spring, so the dot stretches into the element's shape and snaps back to a dot when it leaves. Skip both on touch screens and for prefers-reduced-motion.`,
      },
      {
        name: "dock",
        title: "Dock",
        pitch: "A row of icons that swell under the pointer like a lens passing over them, while their neighbours make room. Icons hop when pressed and keep a dot while they're open.",
        uses: ["App launchers and web desktops", "Portfolio navigation", "Toolbars in editors and drawing tools"],
        files: ["dock.tsx"],
        prompt: `Build a React <Dock items={[{ id, label, icon, href?, onSelect?, active? }]} size zoom spread label /> component. ${REACT}
Never animate width or height: position every icon absolutely and move it only with transform: translateX() scale(), from a bottom-centre origin. In a requestAnimationFrame loop, follow the pointer's x exactly and ease only an "on" amount (0 to 1) as it enters and leaves; if x is eased too, the dock feels slow. Each icon's scale is 1 + (zoom − 1) × on × a cosine falloff of the distance between the pointer and that icon's resting centre, reaching zero after about 2.4 icons. Measure distances from the resting places, not the current ones, or the dock will jitter. Lay the scaled icons side by side, then shift the whole row so the spot that was under the pointer stays under it; the glass bar behind takes the new total width. The label is a separate element above the icon, so its text isn't scaled. A press makes the icon hop twice with keyframes, and open items get a dot. Keyboard focus moves the swell to the focused icon. Shrink the icons with a ResizeObserver when the dock doesn't fit.`,
      },
      {
        name: "compare-slider",
        title: "Compare slider",
        pitch: "Two versions of the same thing with a bead of glass between them. Drag anywhere and it stays under your finger; it nudges itself once so people know it moves.",
        uses: ["Photo editing and restoration", "Redesigns and case studies", "Renovation, maps and satellite views"],
        files: ["compare-slider.tsx"],
        prompt: `Build a React <CompareSlider before after beforeLabel afterLabel start label /> component. ${REACT}
Stack both sides in the same box and cut the top one with clip-path: inset(0 0 0 calc(var(--x) * 1%)), so neither side is resized. Pressing or dragging anywhere sets a target from 0 to 100, using pointer capture and touch-action: pan-y so the page still scrolls on phones. While dragging, the divider stays exactly under the pointer; only the jump of the first press is eased, over about 100 ms. Arrow keys and the opening nudge use a damped spring (stiffness 420, damping 34). Write the position to a CSS variable without re-rendering. The handle is a round bead of glass with backdrop-filter and a bright inner rim; it stretches sideways with the speed, and its two arrows spread on hover. Each label fades as the divider gets close to it. The first time it is 60% on screen, nudge it left, right and back, unless the person has already touched it. Include a visually hidden range input, so arrow keys and screen readers work, and outline the bead when it has focus.`,
      },
    ],
  },
  {
    id: "scroll",
    title: "Scroll",
    line: "Pieces driven by the scrollbar. Text that lights up as you read, cards that pile up, and rows that slide sideways.",
    entries: [
      {
        name: "scroll-words",
        title: "Scroll words",
        pitch: "A paragraph whose words light up one by one as you scroll through it, and dim again if you scroll back.",
        uses: ["Manifestos and about pages", "Product storytelling", "Long quotes"],
        files: ["scroll-words.tsx", "scroll-parent.ts"],
        prompt: `Build a React <ScrollWords text as="p" /> component. ${REACT} ${SCROLL}
Split the text into word spans. Compute how far the paragraph has travelled through the view: 0 when its top is 85% down the screen, 1 when its bottom reaches 40%. Multiply by the number of words; each word's opacity goes from 0.18 to 1 as that count passes it, partially for the word in progress, so the light moves smoothly. Keep the real text in aria-label.`,
      },
      {
        name: "stacking-cards",
        title: "Stacking cards",
        pitch: "Cards that pin to the top as you scroll and pile up, the ones underneath shrinking back and darkening.",
        uses: ["Feature tours and case studies", "Pricing or plan comparisons", "Step-by-step stories"],
        files: ["stacking-cards.tsx", "scroll-parent.ts"],
        prompt: `Build a React <StackingCards top={24} peek={14}> component that takes cards as children. ${REACT} ${SCROLL}
Wrap each card in a position: sticky element with top = top + index × peek, so stuck cards leave their edges showing. For each card, measure how much the next one overlaps it (0 to 1); scale its inner element down by up to 4% per level beneath and lower its brightness by up to 25%, with transform-origin at the top, so the pile looks like a deck being dealt.`,
      },
      {
        name: "horizontal-scroll",
        title: "Horizontal scroll",
        pitch: "A row of panels that slides sideways while you scroll down: the section pins and the track moves across.",
        uses: ["Galleries and portfolios", "Timelines and roadmaps", "Product feature tours"],
        files: ["horizontal-scroll.tsx", "scroll-parent.ts"],
        prompt: `Build a React <HorizontalScroll panel="min(72vw, 560px)" gap={24}> component. ${REACT} ${SCROLL}
Make the outer element as tall as the view height plus the track's extra width, and put a sticky, view-height inner element inside it holding a flex track of panels. As you scroll through the outer element, translate the track left by progress × (track width − visible width), so one pixel down moves it one pixel across. Accept a height for the pinned area and a speed that shortens the scroll distance. Show a "02 / 06" counter in a corner. Re-measure with ResizeObserver.`,
      },
      {
        name: "reading-progress",
        title: "Reading progress",
        pitch: "A thin bar that fills as you read an article, with a label that counts down the minutes left. It measures the article, not the page.",
        uses: ["Blog posts and docs", "Long reports", "Terms and onboarding pages"],
        files: ["reading-progress.tsx", "scroll-parent.ts"],
        prompt: `Build a React <ReadingProgress target={articleRef} top={0} /> component. ${REACT} ${SCROLL}
Measure progress through the target article only, not the whole page: 0 when its top reaches the top of the view, 1 when its bottom reaches the bottom. Draw a 3px bar sticky at the given top offset (so it can sit under a fixed header), scaled with scaleX and transform-origin left. Next to it, a small pill shows the minutes left, from the article's word count at 230 words a minute times what's left, and "Done" at the end.`,
      },
    ],
  },
  {
    id: "transitions",
    title: "Transitions",
    line: "Opening, switching and expanding without a cut: menus, sheets, dialogs and tabs. Everything grows out of where it came from and goes back there.",
    entries: [
      {
        name: "theme-reveal",
        title: "Theme reveal",
        pitch: "A light and dark switch where the new theme spreads out from the button in a growing circle. Try the one at the top of this page.",
        uses: ["Any site with a dark mode", "Settings and preference toggles", "Before and after views"],
        files: ["theme-reveal.tsx"],
        prompt: `Build a React <ThemeReveal onChange /> button that switches between light and dark themes. ${REACT}
Store the choice in localStorage and default to prefers-color-scheme; apply it on <html> as data-theme, the class "dark" and color-scheme. To switch, call document.startViewTransition and change the theme inside it with flushSync; when the transition is ready, animate ::view-transition-new(root) with a clip-path circle that grows from the button's centre to the farthest corner of the screen over 650 ms. Turn off the default crossfade. Without the API or with reduced motion, just switch. The icon is a sun whose rays tuck in while a mask slides over it to make a moon.`,
      },
      {
        name: "sliding-tabs",
        title: "Sliding tabs",
        pitch: "Tabs whose highlight stretches over to the next one instead of jumping, with a glint as it lands, icons that hop, and content that slides in from that side.",
        uses: ["Pricing toggles and plan pickers", "Settings and profile sections", "Segmented filters"],
        files: ["sliding-tabs.tsx"],
        prompt: `Build a React <SlidingTabs tabs={[{ id, label, icon?, content }]} /> component. ${REACT}
A pill-shaped track holds the tab buttons and one absolutely positioned highlight behind them. When the active tab changes, animate the highlight with the Web Animations API in three keyframes: from the old tab, to a stretched shape covering both tabs at 45%, then to the new tab, so it reads as travel. As it lands, a white glint sweeps across the highlight once. The active tab's icon pops a little larger and tilts with a springy cubic-bezier. The panel slides in about 18 px from the direction you moved, with a short blur. Use role tablist, tab and tabpanel, roving tabindex, and arrow keys.`,
      },
      {
        name: "expand-card",
        title: "Expand card",
        pitch: "A card that grows out of its place in the grid into a full panel, and folds back into the same spot, without ever stretching the picture.",
        uses: ["Photo and project grids", "Product quick views", "Team and article cards"],
        files: ["expand-card.tsx"],
        prompt: `Build a React <ExpandCard preview label>{details}</ExpandCard> component. ${REACT}
Clicking the card opens a centred panel over a blurred backdrop showing the same preview plus the details. Animate it so the picture never stretches: measure the card and the panel, scale the panel uniformly by card width / panel width from a top-left origin and translate it onto the card, and use clip-path: inset(0 0 X 0 round r) to hide the part of the panel the card doesn't have (X = panel height − card height / scale). Animate to transform none and an empty inset. The details and the close button fade up once it has mostly grown. Closing: fade the details out first (about 140 ms), then run the same morph in reverse, then remove the panel and return focus to the card. Render the open panel in a portal on document.body, so no parent can trap it under other content. Hide the original card while open. Escape and the backdrop close it.`,
      },
      {
        name: "accordion",
        title: "Accordion",
        pitch: "The open panel lifts off the list into a card: it opens to its real height with a soft spring, the plus spins into a minus, and the blocks inside rise in one after another.",
        uses: ["FAQs", "Settings and filters", "Docs and long forms"],
        files: ["accordion.tsx"],
        prompt: `Build a React <Accordion items={[{ id, title, content }]} multiple? /> component. ${REACT}
Animate height without measuring: wrap each panel in a grid whose grid-template-rows transitions between 0fr and 1fr, with an inner overflow: hidden element, using cubic-bezier(.3, 1.2, .4, 1). When an item opens it becomes a card: background, rounded corners, a soft deep shadow, more padding and a negative side margin, all transitioned, so it lifts off the list and nudges its neighbours apart. The icon is a plus in a circle that fills and turns 180° while one bar flattens into a minus. Each direct child of the content fades in, rises 6 px and unblurs, with a 60 ms stagger. Headers are buttons inside headings with aria-expanded and aria-controls; closed panels are inert.`,
      },
      {
        name: "pop-dialog",
        title: "Pop dialog",
        pitch: "A dialog born from its button: the button stretches, keeping its colour and rounded corners, and becomes the dialog. Closing folds it back in.",
        uses: ["Confirmations and quick forms", "Share and invite panels", "Details behind an info button"],
        files: ["pop-dialog.tsx"],
        prompt: `Build a React <PopDialog trigger title>{content}</PopDialog> component on the native <dialog> element, so focus trapping, Escape and the backdrop come for free. ${REACT}
After showModal(), measure the button and the dialog. Animate the dialog from a state where it looks exactly like the button: translated so their centres match, clip-path: inset() cutting it down to the button's size with the button's border radius, and the button's background colour; to its own size, radius and colour, with a springy cubic-bezier(.3, 1.15, .35, 1) over about 600 ms. Hide the real button meanwhile, so it reads as the button turning into the dialog. The content fades up and unblurs once the shape is nearly there. Closing (Done, Escape via the cancel event, or a click on the backdrop): fade the content out, run the morph in reverse, close the dialog, show the button again and focus it.`,
      },
      {
        name: "command-palette",
        title: "Command palette",
        pitch: "A ⌘K menu that drops in from the top: results re-sort as you type and slide to their new places, the letters you typed light up, and one highlight glides to the active row.",
        uses: ["Apps with many pages or actions", "Docs and dashboards", "Keyboard-first tools"],
        files: ["command-palette.tsx", "use-flip.ts"],
        prompt: `Build a React <CommandPalette commands={[{ id, label, group?, keywords?, hint?, icon? }]} onSelect hotkey="k" /> component on the native <dialog> element, so focus and Escape come for free. ${BASE}
⌘K or Ctrl+K toggles it. Opening: showModal(), then the box drops in from 14 px above while it scales from .97 and unblurs; closing plays a short fade up and then close(). Filter with a small fuzzy score: every typed letter must appear in order, consecutive letters and word starts score higher, and matched letters are wrapped in <b>. Re-sort by score as you type and slide rows to their new places with FLIP. One absolutely positioned highlight moves to the active row (transform and height transitions) instead of each row lighting up. Arrow keys move, Enter runs, hovering sets the active row; group headings show when the query is empty. Use role combobox and listbox with aria-activedescendant, and an empty state that says what to try.`,
      },
      {
        name: "bottom-sheet",
        title: "Bottom sheet",
        pitch: "A panel that slides up from the bottom and rests at a few heights. Drag it and it follows the finger, stretches past the top, and a flick carries it to the next height or closes it.",
        uses: ["Mobile filters, menus and details", "Maps and media players", "Share and checkout panels"],
        files: ["bottom-sheet.tsx"],
        prompt: `Build a React <BottomSheet open onOpenChange snaps={[0.45, 0.92]} title contained?>{content}</BottomSheet> component. ${REACT}
It is a full-height panel fixed to the bottom and moved only with translateY, so it never re-lays out. Open, it rests at the first snap (a fraction of the window or of its parent when contained). A press becomes a drag only after it moves 5 px, so taps on buttons inside still work; inside the scrolling body, only drag when it is scrolled to the top. While dragging, follow the finger with no transition; past the highest snap, move at a quarter speed like a rubber band. On release, project where it would land (height + velocity × 180 ms): below half the first snap it closes, otherwise it springs to the nearest snap with cubic-bezier(.22, 1.1, .36, 1). A scrim behind darkens with the height and closes it on click; Escape closes it. The grab bar widens while dragging. role="dialog", aria-modal and an aria-label.`,
      },
    ],
  },
]

/** The order packs appear in on the site. */
export const PACKS: Pack[] = ["cursor", "micro", "text", "backgrounds", "transitions", "data", "scroll"].map((id) => ALL.find((p) => p.id === id)!)

export const CATALOG: Entry[] = PACKS.flatMap((p) => p.entries)
export const packOf = (name: string) => PACKS.find((p) => p.entries.some((e) => e.name === name))!
