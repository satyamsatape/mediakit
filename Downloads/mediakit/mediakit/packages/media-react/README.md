# @mediakit/media-react

React adapter for `media-core`. **No business logic** — it owns a client instance,
maps async calls to React state, and cancels on unmount.

```tsx
<MediaProvider config={{ apiKey: import.meta.env.VITE_PEXELS_API_KEY }}>
  <App />
</MediaProvider>
```

| Hook | Returns |
|---|---|
| `useMediaFeed({ query, kind, perPage, enabled })` | `{ items, loading, loadingMore, error, hasNextPage, totalResults, loadMore, refresh }` |
| `useMediaItem(id, kind)` | `{ item, loading, error }` |
| `useMediaActivity()` | `{ view(item, context?), download(item, quality?) }` |
| `useMediaEvents(type, listener)` | subscribes for the component's lifetime |
| `useMediaClient()` | the raw `MediaClient` escape hatch |

Why so few hooks: search and trending are the same paged feed with a different
argument, so they are one hook (`useMediaFeed`) rather than two near-identical ones.
Everything else is either a single fetch or activity tracking.

The feed de-dupes by item id across pages (Pexels repeats items near page boundaries)
and aborts in-flight requests when the query, kind, or component lifetime changes.
