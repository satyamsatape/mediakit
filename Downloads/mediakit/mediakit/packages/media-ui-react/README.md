# @mediakit/media-ui-react

Pure-UI, headless components. **Zero dependencies on `media-core` or the wrappers** —
these hooks are generic over `T` and receive data plus callbacks as props. They do
not know Pexels exists.

## What ships

| Export | Behaviour it owns | Behaviour you own |
|---|---|---|
| `useGrid` / `<Grid>` | keyboard activation, `role=grid/gridcell`, IntersectionObserver sentinel, load-more button state | every element, every style |
| `useLightbox` / `<Lightbox>` | focus trap + restore, Escape/←/→, scroll lock, overlay click-out, `role=dialog` | the `<img>`/`<video>`, layout, animation |
| `useReelSwiper` / `<ReelSwiper>` | active-slide detection, scroll-snap wiring, keyboard paging, prefetch trigger | slide height, media element, overlays |

## Prop-getter contract

Every getter merges your props over the hook's: `on*` handlers compose (yours runs
first and can cancel the hook's with `preventDefault()`), `className` concatenates,
`style` shallow-merges, everything else you pass wins.

```tsx
const grid = useGrid({ items, getId: (i) => i.id, onSelect, onLoadMore, hasNextPage, loading });

<div {...grid.getGridProps({ className: "grid" })}>
  {grid.entries.map(({ item, id, index }) => (
    <figure key={id} {...grid.getItemProps({ item, index, className: "cell" })}>
      <img src={item.thumb} alt={item.alt} loading="lazy" />
    </figure>
  ))}
  <div {...grid.getSentinelProps()} />
</div>
```

The only styles the package emits at all are the two structurally-required
scroll-snap declarations in `useReelSwiper` (`scroll-snap-type` / `scroll-snap-align`),
and you can override both by passing your own `style`.
