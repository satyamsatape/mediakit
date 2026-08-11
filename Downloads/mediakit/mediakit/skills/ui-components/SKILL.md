---
name: mediakit-ui-components
description: Use when building UI with the headless @mediakit/media-ui-react (or media-ui-native) primitives — Grid, Lightbox, Reel Swiper, prop-getters, styling contract, accessibility. Do not use for data fetching or SDK setup.
---

# Building UI with @mediakit/media-ui-react

These components ship **behaviour only**. They render no elements and no styles.
You write every tag and every class.

## Hard rules

1. The UI package must never import `@mediakit/media-core` or `@mediakit/media-react`.
   Components receive plain data + callbacks as props. If a component needs a Pexels
   concept, that is a bug — lift it to the app.
2. Always spread a prop-getter onto the element; never re-implement its behaviour.
   `<div {...grid.getGridProps()}>` — not `<div role="grid">`.
3. Pass your props **into** the getter, not next to it:
   ✅ `{...grid.getItemProps({ item, index, className: "cell" })}`
   ❌ `{...grid.getItemProps({ item, index })} className="cell"` (drops the merge)
4. Never add `onClick` beside a getter that already provides one; pass it through the
   getter so both run. Yours runs first and can cancel the hook's with `preventDefault()`.
5. Do not add a stylesheet to the UI package. Styles live in the app.

## Grid (infinite scroll)

```tsx
const grid = useGrid({ items, getId: (i) => i.id, onSelect, onLoadMore, hasNextPage, loading });

<div {...grid.getGridProps({ className: "grid" })}>
  {grid.entries.map(({ item, id, index }) => (
    <figure key={id} {...grid.getItemProps({ item, index, className: "cell" })}>
      <img src={item.src.medium} alt={item.alt} loading="lazy" />
    </figure>
  ))}
  <div {...grid.getSentinelProps()} />   {/* required for infinite scroll */}
</div>
<button {...grid.getLoadMoreProps()}>Load more</button>  {/* keyboard fallback, keep it */}
```
- Render the sentinel **after** the last item, always.
- Cells are `tabIndex=0` + Enter/Space activatable already. Add `alt` text; that is yours.

## Lightbox

Controlled: the app owns `index` and `onIndexChange`/`onClose`.

```tsx
const lb = useLightbox({ items, index, onIndexChange, onClose, onItemView });
if (!lb.isOpen) return null;
<div {...lb.getOverlayProps({ className: "overlay" })}>
  <div {...lb.getDialogProps({ className: "dialog", "aria-label": lb.item.alt })}>…</div>
</div>
```
Handled for you: focus trap, focus restore, Escape, ←/→, body scroll lock, click-outside.
Do **not** add your own key listeners or `autoFocus`. Do supply `aria-label` on the dialog.
Prev/next buttons must come from `getPrevButtonProps` / `getNextButtonProps` so disabled
state stays correct at the ends when `loop: false`.

## Reel Swiper

```tsx
const reel = useReelSwiper({ items, getId, onActiveChange, onLoadMore });
<div {...reel.getContainerProps({ className: "reels" })}>
  {items.map((item, index) => (
    <section key={item.id} {...reel.getSlideProps({ item, index, className: "reel" })}>
      <video src={item.src.medium} muted playsInline loop autoPlay={reel.isActive(index)} />
    </section>
  ))}
</div>
```
- The container/slide getters set `scroll-snap-type` / `scroll-snap-align` inline; give the
  container a fixed height and each slide the same height in your CSS or snapping won't work.
- Gate playback on `reel.isActive(index)` — never play every video.
- `onActiveChange` is the correct place to report a view; do not fire views in `map()`.

## React Native

`@mediakit/media-ui-native` mirrors the API with RN idioms: `getListProps()` for `FlatList`,
`getModalProps()` for `Modal`, `onPress` instead of `onClick`, `style` arrays instead of
`className`. Same rules apply.

## Checklist

- [ ] every getter spread, nothing re-implemented
- [ ] user props passed inside the getters
- [ ] grid sentinel rendered; load-more button kept
- [ ] dialog has an accessible name; no custom key handlers
- [ ] reel slides have an explicit height; only the active video plays
- [ ] no styles inside the UI package
