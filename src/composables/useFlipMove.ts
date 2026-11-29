import { nextTick, onScopeDispose, watch, type Ref } from 'vue'

/**
 * useFlipMove — slide an element between two CSS-determined placements.
 *
 * For an element whose box comes from CSS layout (a grid item that jumps to
 * another column, say), this tweens the jump: it reads the box before the
 * reactive change lands, and after the patch it pins the old position with an
 * inline relative `left` offset, releases it, and lets the stylesheet's
 * transition carry it home. Two constraints shape this:
 *
 * - `left`, never `width`: a definite inline width would feed the element's
 *   content-based track sizing back on itself and drag the whole row along on
 *   every animation frame.
 * - `left`, never `transform`: a composited transform animation promotes the
 *   element to its own layer, which re-rasterizes the text painted above it
 *   from subpixel to grayscale anti-aliasing and back — the glyphs shimmer
 *   after the animation ends. A relative offset animates on the main thread
 *   and changes nothing about layerization.
 *
 * The element ends at its CSS geometry either way, so a skipped flip (first
 * appearance, no layout, reduced motion) still leaves it correct.
 */
export function useFlipMove(target: Ref<HTMLElement | null>, source: () => unknown): void {
  let previous: { left: number; empty: boolean } | null = null
  let timer: ReturnType<typeof setTimeout> | null = null

  function release(): void {
    if (timer !== null) {
      clearTimeout(timer)
      timer = null
    }
    const element = target.value
    if (!element) return
    element.style.transition = ''
    element.style.left = ''
  }

  onScopeDispose(release)

  watch(source, () => {
    const element = target.value
    if (!element) return
    const rect = element.getBoundingClientRect()
    /* Zero box: no layout here (jsdom, display:none). Nothing to animate from. */
    previous = { left: rect.left, empty: rect.width === 0 && rect.height === 0 }

    void nextTick(() => {
      const from = previous
      previous = null
      const moved = target.value
      if (!moved || !from || from.empty) return
      /* Drop a pending flip first: its inline offset would skew the target
         box, which must be the pure CSS geometry. */
      release()
      const rect = moved.getBoundingClientRect()
      if (rect.width === 0 && rect.height === 0) return
      const dx = from.left - rect.left
      if (Math.abs(dx) < 0.5) return

      /* Paint the old position with transitions off, force a style flush so it
         is the before-value, then let go and tween back to the CSS geometry. */
      moved.style.transition = 'none'
      moved.style.left = `${dx}px`
      void moved.offsetWidth
      moved.style.transition = ''
      moved.style.left = '0px'

      /* Reduced motion zeroes the duration tokens: snap back to pure CSS. */
      const durations = getComputedStyle(moved).transitionDuration.split(',')
      const duration = Math.max(...durations.map((value) => parseFloat(value) * 1000))
      if (Number.isFinite(duration) && duration > 0) timer = setTimeout(release, duration + 60)
      else release()
    })
  })
}
