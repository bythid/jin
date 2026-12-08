# Changelog

Every release, newest first, written for the application that has to react to the change —
including behaviour that only shows up in an unusual host layout, because that is the kind of change
that costs downstream an afternoon. The git history holds the full detail; this file records what an
upgrade requires.

## How versions work

Semantic Versioning, in its pre-1.0 reading:

- **0.x.y** — the component API is still moving. A `y` release only fixes; an `x` release may change
  behaviour or the API, and its entry says so. Nothing an application can see changes without a line
  in here.
- **1.0.0** — when the surface documented in [docs/components.md](docs/components.md) stops moving.

A release is one commit on `main` that bumps `package.json` and adds the entry below it, tagged
`vX.Y.Z`. A consumer pinned to a `file:` or git dependency can point at the tag and read exactly
what it contains. Entries are written for the application that has to react — including behaviour
that only shows up in an unusual host layout, because that is the kind of change that costs
downstream an afternoon.

## [0.8.0] — 2026-12-08

Added:

- **`JinSegmentedControl`: `segmentWidth` picks how the track divides.** `'content'` (the default,
  unchanged) sizes each segment to its own label and divides only the leftover width, which is what
  the control did before. `'equal'` gives every segment the same share of the track, for a host that
  lays the control across a row and wants the options to read as one unit rather than as two
  differently sized pills. A segment never shrinks below its own label, so the even split shows up
  once the track is wide enough for it, and a narrower track keeps the wide segments at label width.
  Nothing changes for a host that does not pass the prop.

## [0.7.2] — 2026-11-29

Fixed:

- **`JinSegmentedControl`: the selected pill no longer reads as a hollow ring on the dark themes
  whose border outranks its fill.** The thumb's fill is `--jin-surface-raised`, the same token the
  surrounding panel paints with, so the pill's read rests on the fill-to-track boundary it forms
  crossing the sunken track. On claymorphism dark that boundary is severed by the 3px border, and
  with fill equal to the panel colour the interior reads as a hole: the selected pill looks like a
  larger outlined circle than the solid pill the same theme shows in light mode. minimalism &
  swiss style dark has the same read one border narrower. The stylesheet now resolves the fill
  through `--jin-segmented-thumb-surface` (default unchanged: `--jin-surface-raised`), and the two
  dark files set it to their border tone, which turns the same silhouette into a solid pill.
  Thirteen of fifteen themes render pixel-identically; nothing changes in any light mode.

- **`JinSegmentedControl`: segments size to their own labels, and the pill slide no longer shakes
  the row.** The tracks were equal 1fr columns under a percentage-sized pill, so a one-character
  segment inherited the widest label's width and the selected pill sat around it with a
  character-width of dead space on each side. Tracks are now content-sized
  (`minmax(min-content, auto)`); a stretched host still divides the leftover width equally across
  the segments, which 1fr would have flattened back to equal columns. The pill is an in-flow grid
  item placed in the checked column — its geometry stays CSS-owned on resize and font load — and
  the slide animates a relative `left` offset: no inline width (it fed back into the content-sized
  tracks and dragged the row along every frame) and no composited transform (it promoted the pill
  to its own layer, re-rasterizing the labels from subpixel to grayscale anti-aliasing, so the
  glyphs shimmered after the animation ended). The checked segment also keeps its normal weight
  now: a weight change alters glyph metrics, which re-spread content-sized tracks on every
  selection, and synthetic medium faces render unevenly across CJK system fonts. State is carried
  by the pill and the text colour, never by colour alone.

- **`JinSegmentedControl`: the flipping pill no longer escapes the capsule on the overshoot-easing
  themes.** Claymorphism's back-out easing carries the pill past its target column, and from an
  end column that lands outside the capsule. The capsule now clips at its rounded wall instead of
  taming the easing, so the overshoot reads as the pill pressing into the track's mould; themes
  without an overshoot easing render pixel-identically.

## [0.7.1] — 2026-11-28

Fixed:

- **`JinSegmentedControl`: the pill inset no longer derives from `--jin-border-width`.** It was
  `calc(var(--jin-border-width, 1px) * 2)`, which silently assumed 1px borders. On the three
  thick-stroke themes (claymorphism, brutalism, neubrutalism — `--jin-border-width: 3px`) the
  inner track collapsed until the raised pill rendered shorter than its own label: claymorphism's
  small control left a 14px painted pill under a 14px font. The inset is now a fixed `2px`. Every
  1px-border theme (twelve of fifteen) renders pixel-identically; only the three thick-stroke
  themes change, and they regain a pill that encloses its text. A host that overrode
  `--jin-segmented-inset` to work around this can drop the override.

## [0.7.0] — 2026-11-26

Added:

- **`JinSegmentedControl`**, a single-select pill group for switching between a small set of peer
  options. Built over native radio inputs in one group, so the group stays one tab stop and screen
  readers announce actual radios; arrows move and select while skipping disabled segments, and the
  selected segment is marked by the raised pill plus the text weight, not by colour alone. The
  number of segments is open — the gallery demonstrates two to five, the range the guidance targets
  — and the raised pill is one percentage-sized layer, so the segments fill whatever width the host
  gives the control. Props: `items` (`SegmentedItem[]`), `modelValue`, `size` (`sm | md | lg`),
  `disabled`, `name`, `ariaLabel`; an item's `tooltip` renders as the native `title`. The
  `SegmentedItem` type is exported with the component.

Nothing existing changes. A host that does not import the new component sees no difference and
there is no migration step.

## [0.6.0] — 2026-11-15

Added:

- **Accent-hue recoloring on the theme controller.** `useTheme().setAccentHue(hue)` re-anchors
  the current theme's colour family onto the hue you pick. The anchor is the ground — the colour
  most of the page wears lands exactly on the picked hue — falling back to the accent for themes
  whose ground is a pure neutral. Every colour-bearing token rotates by the same OKLCH hue delta
  with lightness and chroma held, the semantic state colours (danger, warning, success, info)
  never move, and the result is re-measured against WCAG AA with lightness clamped where the
  rotation alone missed. A second bounded axis, `setLightnessOffset(delta)` (±0.15 of OKLCH
  lightness), slides the whole family lighter or darker — pure grays included, which hue rotation
  alone cannot reach. `validateRecolor()` returns the per-pair ratios; the axes ride in
  `ThemeSnapshot.accentHue` and `ThemeSnapshot.lightnessOffset`, so the host's existing `onChange`
  persistence stores them too. A few styles limit what moves (`RECOLOR_PARTICIPATION`): e-ink-paper
  rotates nothing, pixel-art only its accent family. Existing hosts are unaffected — nothing
  changes until `setAccentHue`/`setLightnessOffset` is called.
- **Recolor exports for hosts building their own palette controls:** `computeRecolor` (the pure
  hue re-anchoring decision), `hueOfColor` (hue of any CSS colour) and `RECOLOR_PARTICIPATION`
  (the per-style participation table).

Changed:

- **Three catalogue styles retuned away from violet: `claymorphism`,
  `memphis-design`, `aurora-ui`.** None of the three requires purple — only
  retro-futurism does, and it keeps its indigo. claymorphism now runs a baby-blue
  pastel accent (its `info` family moved to cyan to stay distinct from the blue
  accent) on a blue-gray ground; memphis-design drops its violet night ground
  for a warm charcoal and carries a plain blue where "blue purple" used to sit
  (the `info` family and the confetti squiggle); aurora-ui's flowing gradient is
  teal-blue-pink, its dark glow is blue and its focus ring is the pink end of
  the aurora in both modes. Applications that picked these styles for their
  violet palette should re-look at the dark modes; no token names or selectors
  changed. Every file still restates the whole 80-token contract and passes
  `tools/check_contrast.py` at WCAG AA.
- **Documented how to recolor a style without changing it** — `docs/consuming.md`
  §5 now gives the token-override recipe (a stylesheet stacked after the theme
  files, or inline overrides on `<html>`, colour tokens moved as a family) and
  states that contrast on overridden values is the application's responsibility.
- **Multi-line prose asks for `text-wrap: pretty`.** Twelve prose classes —
  alert, toast, notification, modal, drawer, card and result descriptions, field
  hints and errors, popconfirm message and description, detail-list values — opt
  into `text-wrap: pretty`, an additive hint that older engines ignore and that
  falls back to greedy breaking. Short chrome (labels, tabs, buttons) keeps
  greedy breaking. CJK prose is the reason: at nearly every width it ends a
  paragraph with a lone character on the last line, and `pretty` avoids that
  where it is supported. No token, selector or prop changed; a host that
  overrides `white-space` on a description is unaffected.

## [0.5.0] — 2026-11-15

Added:

- **Three new styles: `retro-futurism`, `aurora-ui`, `e-ink-paper`.** Each ships
  a light and a dark file under `themes/`, restates all 80 contract tokens, and
  is selectable through `data-jin-style`. They were picked to open contract
  axes the first batch of catalogue styles left untouched: retro-futurism is
  the second style with a real `--jin-surface-texture` (a CRT raster) and draws
  depth as neon glow; aurora-ui makes `--jin-surface-gradient` the main visual
  and uses coloured glow for elevation; e-ink-paper is the only achromatic
  style — the accent is ink, the state colours are stepped grays (safe because
  the library never signals state by colour alone), and elevation is declared
  `none` with borders carrying depth. Existing hosts are unaffected: the new
  ids only appear if a host opts in.
- **Three more styles: `skeuomorphism`, `memphis-design`, `pixel-art`.** Same
  shape as above — a light and a dark file, all 80 tokens, new
  `data-jin-style` ids. skeuomorphism is the style the token contract itself
  reserved a window for (`--jin-duration-slow` at 300–500ms; this
  implementation uses 480ms) and brings layered realistic shadows, a brushed
  specular sheen, and a linen-crosshatch texture; memphis-design adds the
  geometric-confetti texture and declares depth `none` like the flat styles
  it descends from; pixel-art is the only user of `steps()` easing, with a
  dither-checker texture and hard block shadows. Existing hosts are
  unaffected: the new ids only appear if a host opts in.

Changed:

- **Notifications now default to the bottom-end corner.** The notification
  store behind `JinNotificationRegion` (and the one `useNotifications` creates
  on demand) places new messages at `bottom-end` unless the caller passes an
  explicit `position` — per entry or as the store's `defaultPosition`.
  Toasts keep the historical `top-end`, so the two regions no longer share a
  corner by accident. Hosts that already pass an explicit `position` are
  unaffected; hosts that expect notifications at the top-end must pass it or
  flip the region after upgrading.

Fixed:

- **Closing a dialog no longer drops focus on `<body>`.** The focus return the
  dialogs promise — back to the opening control, to a focusable fallback when
  it became unfocusable — was only half-wired: the fallback candidate was
  never computed, so a trigger that had been removed or disabled while the
  dialog was open left keyboard focus on `<body>`, restarting the user from
  the top of the page. The return now goes to the trigger's nearest focusable
  ancestor, else to the first focusable element outside the panel. Dialogs
  whose trigger is still focusable are unchanged.

## [0.4.1] — 2026-10-28

Added:

- **JinTree rows can size to their content.** `rowWidth="content"` turns each
  row into a chip sized to its own content instead of a full-width strip: rows
  rest on `--jin-surface`, and a gap is reserved on the right so even the
  longest row leaves a clickable blank strip — the rest of the tree becomes a
  first-class blank surface the application can paint and give its own context
  menu (a file manager's folder background). Hover and selection paint the
  chip as before. The default `rowWidth="fill"` is unchanged: rows still span
  the tree, and hosts that never pass the prop see no difference.

- **Select and combobox popups match their trigger's width.** The `JinSelect`
  listbox and the `JinCombobox` popup are now never narrower than the control
  they anchor to, so the dropdown lines up with the field on both edges in any
  host layout (before, the panel was purely content-sized and only its left
  edge aligned). Longer content can still widen the panel past the control, up
  to the popover max-width cap — and a control wider than that cap stretches
  the panel past it, because a matched min-width wins over the stylesheet
  max-width. The capability is generic: `JinPopover` takes a
  `matchAnchorWidth` prop (default `false`) and `usePositioning` takes the
  same option, so other anchored panels can opt in. Popovers, tooltips, menus
  and popconfirms are unchanged.

Fixed:

- **Tooltip open/close no longer misfires around clicks and focus.** The
  trigger decision moved into the pure state machine
  `createTooltipTrigger` (`src/core/tooltip-trigger.ts`); `JinTooltip` only
  forwards events and paints. Application-visible changes: a swipe through
  the anchor cannot leave a hint that then refuses to close, because leaving
  cancels a pending open; pressing or hitting Escape closes at once **and
  pins the interaction** — the click focus that lands inside the anchor no
  longer re-opens the hint the pointer is still standing in, and it comes
  back only after the pointer (or focus) leaves and re-enters; while the
  close linger is running a re-enter cancels it instead of restarting the
  open delay. `openDelay` / `closeDelay` defaults and meanings are unchanged
  (300 / 80 ms; delays of 0 commit immediately). Hosts that drove the tooltip
  only through its props are unaffected.

## [0.4.0] — 2026-10-06

Added:

- **Whole-sequence offsets for the feedback regions.** `JinToastRegion` and
  `JinNotificationRegion` take an `offset` prop — `{ x?, y?, unit? }` with
  `unit: 'px' | 'percent'` (default `'px'`) — that shifts the entire message
  sequence by a signed amount from its pinned corner, so a host can move the
  stack off its own chrome or park it proportionally (`percent` resolves
  against the viewport and follows window resizes). Directions are physical
  and absolute (`+x` right, `+y` down, no RTL mirroring); the queue semantics
  are untouched — messages still group, stack, pause and evict by position —
  and an offset may push messages off-screen rather than being clamped. The
  transform decision is exported as `regionTransform(position, offset)` with
  its `RegionOffset` type, for hosts that build their own regions.

- **`JinCombobox` — a type-to-filter select with optional free-form entry.** A
  text input whose value filters a listbox of options (case- and
  diacritic-insensitive substring match, highlighted in the default rows),
  following the WAI-ARIA combobox pattern: the input is the trigger and keeps
  focus while the popup is open, `aria-activedescendant` moves through the
  options, arrows navigate (skipping disabled rows), `Enter` commits,
  `Home`/`End` address the list while it is open, and `Escape` closes the
  popup first and clears the value after. `freeEntry` makes the committed value
  independent of `options`: with it, a typed value that matches nothing
  commits on `Enter` or blur (whitespace-trimmed); without it, the list is
  authoritative and unmatched text reverts on blur. `update:modelValue` fires
  on commit — option picked, `Enter`, or blur with a changed value — never per
  keystroke. Same `SelectOption[]` props as JinSelect (including the `#option`
  slot for rich rows), plus `size`, `placeholder`, `disabled`, `invalid`,
  `block`, `ariaLabel`, and `openOnFocus` (default `true`). The popup rides the
  shared portal/overlay stack like every other anchored control; the popup is
  **custom-only** — `<datalist>` cannot carry custom rows or the free-entry
  affordance. Several-hundred-row lists are deliberately not windowed:
  measured in the gallery, opening with 500 options costs ~65 ms to first
  paint and a filter keystroke 1–6 ms (see docs/components.md). Applications
  that need the matching decisions directly get `filterIndices`, `foldText`
  and `matchSegments` exported from the package root.

- Two new keys in the strings contract (`version` is now `0.2.0`):
  `combobox.noMatches` ("No matches") for the restricted empty-filter state,
  and `combobox.useTypedValue` (`Use "{value}"`) for the free-entry commit
  affordance — the first contract key that carries a `{value}` variable, so a
  host `t` that returns its own template must interpolate the vars it
  receives. Applications aligning dictionaries against `contracts/strings.json`
  add the two keys.

- `closeButtonSide` is now exported from the package root. It is the decision
  behind JinModal's corner close control (`'left'` on Apple platforms,
  `'right'` elsewhere), and applications that draw their own dialog chrome —
  a popover styled as a window, a custom header with a close or back control —
  should place that control on the same side so it matches the window
  conventions their users already know.

Fixed:

- **The portal now ranks above host chrome.** `.jin-portal` carried
  `z-index: 0`, which turned the whole overlay system into one stacking
  context at level 0: the layer tokens an entry holds (dropdown 1000 …
  tooltip 1500) only competed inside the portal, and any host element with a
  z-index of its own — a sticky header at `--jin-z-sticky` (900) — painted
  over toasts, modals, tooltips and dropdowns that crossed it. The portal now
  takes the overlay system's floor (`var(--jin-z-dropdown)`) instead, so the
  shared scrim also dims sticky chrome while an overlay is open, which is what
  the layer contract always expressed. Applications that worked around this
  by pushing their own chrome's z-index above the portal can drop the
  workaround.

- **A closed overlay no longer swallows Escape.** `useDismissable` kept the
  document-level key listener attached after its overlay unregistered from the
  stack: with the overlay id gone it considered itself "open" and re-armed, and
  its `stopPropagation` then intercepted every Escape on the page — so a
  mounted-but-closed popover, select, popconfirm or context menu silently
  prevented Escape from reaching a modal behind it (and the combobox's
  second-Escape clear). Listeners now detach when the stack entry is gone.

- **Positioned panels now follow their own content growing or shrinking while
  open.** `usePositioning` only re-measured on scroll and window resize, so a
  popover whose content got taller after opening — an async list filling in, a
  view switch inside the panel — kept its open-time coordinates and could
  leave the viewport at the bottom. A `ResizeObserver` on the floating element
  now feeds the same update path; placement is recomputed (flip and shift
  included) whenever the panel's box changes. Applications that worked around
  this by calling `update()` after content changes can drop that workaround.

## [0.3.1] — 2026-10-02

Fixed:

- **A nested overlay now stacks above the overlay that opened it.** The stack
  assigned `z-index = layer token + position`, and the token is a fixed base, so
  a lower-numbered layer could never outrank a higher one: a select inside a
  dialog is a `dropdown` (1000) inside a `modal` (1200), and it painted *behind*
  the dialog — the listbox was open, hit-testing landed on the dialog, and the
  list could not be clicked at all. The token is now a **floor**: the z-index
  never decreases along the stack, which is what `topmost()`, Escape and
  outside-click routing already assumed. Layer bases, and therefore the visual
  order of unrelated surfaces, are unchanged. Applications that worked around
  this by raising `--jin-z-dropdown` above `--jin-z-modal` themselves can drop
  that override after upgrading.

- **Injection keys are now in the global symbol registry.** Every control
  reaches the shared overlay stack, theme controller, translation context and
  feedback stores through an `InjectionKey`, and a plain `Symbol('jin-overlay')`
  is unique per module evaluation. A host that loaded two copies of the library —
  a bundler pre-bundling one and serving the other from source, two versions in
  a monorepo, a micro-frontend — therefore had two keys that merely look alike:
  the plugin provided its controller under one, a component from the other copy
  looked up the second, missed, and silently fell back to a private one. Nothing
  threw; overlays stopped being layered (a select inside a dialog painted behind
  it and took no clicks), Escape stopped reaching the topmost overlay, and
  translations and theme reverted to the library defaults. The keys are
  `Symbol.for('jin.…')` now, which is one symbol in every copy. Applications are
  unaffected: `app.provide` is still per app, so two Vue apps on one page keep
  their own controllers.

## [0.3.0] — 2026-10-02

Changed:

- **`JinModal`: the corner close button now floats over the panel chrome** —
  top-left on Apple platforms (mirroring the system traffic lights, decided
  from the user agent and not mirroring with the document direction) and
  top-right elsewhere (inline end, mirrors in RTL). It previously flowed after
  the footer with no positioning at all, which read as a stray button below
  the dialog's own action row. Hosts that render their own close affordance
  keep `hideClose`; hosts that want the old flow position can override the
  new `position: absolute` on `.jin-modal__close` from their side.

Added:

- `core/platform.ts` — `closeButtonSide(userAgent)` decides that placement as
  a pure, tested decision.

## [0.2.1] — 2026-09-30

Fixed:

- Removed ten unused declarations (leftover imports, locals and an unexported
  positioning helper) that consumers' `noUnusedLocals` / `noUnusedParameters`
  flag when they typecheck the library through the `source` export condition.
  The library's own typecheck now runs with both flags set, so this class of
  drift cannot come back.

## [0.2.0] — 2026-09-30

Added:

- `JinContextMenu` now forwards the `#item` slot to its inner `JinMenu`, so hosts can render their
  own row content (hint glyphs, badges) in a pointer-anchored menu. Without the slot the rendering
  is byte-for-byte what it was — the fallback replicates JinMenu's default label span.

## [0.1.0] — 2026-09-29

First release.

`@bythid/jin` is a token-driven Vue 3 control library. Two ideas carry it: behaviour is plain
TypeScript that assumes no DOM and no Vue, so most of it is decidable without a browser; and the
style surface is one contract — `contracts/tokens.json`, 80 tokens under the `--jin-` prefix — that
every theme restates in full instead of inheriting values from another.

### Added

- **36 components** behind one entry point, `@bythid/jin`, alongside `JinUI` — the plugin that
  installs the theme controller, the translation bridge and the capability probes.
- **Nine styles, each with a light and a dark variant** (18 files under `themes/`): `jin` plus eight
  implemented from the [ui-ux-pro-max-skill](CREDITS.md) catalogue. Style and mode are two
  orthogonal axes set on `<html>` — `data-jin-style` and `data-jin-mode`.
- **Subpath exports** for the pieces an application composes itself:
  `@bythid/jin/styles.css` (the base stylesheet), `@bythid/jin/themes/*.css`,
  `@bythid/jin/contracts/*.json` (the token and string contracts), and `@bythid/jin/package.json`.
- **Overlays that share one stack**: dialogs, menus, selects, tooltips and popovers all measure
  inside `.jin-portal`, so escape reaches the topmost layer and closes one at a time; focus is
  trapped while open and returns to the trigger on close.
- **A translation bridge**: `app.use(JinUI, { t })` hands the library the application's translate
  function, and every string it renders — including "Close", "Expand all" and "No data" — comes from
  `contracts/strings.json` through it.

### What an application has to know

- `vue ^3.5` is the single peer dependency. The library never ships a copy of Vue; a second one is
  the most confusing failure this setup has.
- **The base stylesheet is an import the application writes**:
  `import '@bythid/jin/styles.css'`. It is deliberately not a side effect of importing the module,
  because a bundler can drop a stylesheet imported from inside a dependency — silently, with every
  control still rendering. When it is missing, the plugin warns once at install with the specifier
  to add.
- Style and mode are set on `<html>`, not on the component tree, and every theme defines the whole
  contract, so switching styles cannot leave a token undefined.
- `prefers-reduced-motion: reduce` zeroes every duration token except the mechanical animations
  (spinner, skeleton sweep).
