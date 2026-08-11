---
name: mediakit-data-wiring
description: Use when wiring Pexels media data into a React app with @mediakit/media-react — provider setup, API key handling, feed/pagination hooks, activity events. Do not use for styling or component markup.
---

# Wiring data with @mediakit/media-react

## Hard rules

1. **Never import `@mediakit/media-core` from app code.** Only `@mediakit/media-react` may. If you need a core type, re-export it from the wrapper.
2. **Never import `@mediakit/media-ui-react` from wrapper code, or vice versa.** Only the app imports both.
3. The API key enters the app exactly once, in `<MediaProvider config={{ apiKey }}>` at the root. Never read `import.meta.env.VITE_PEXELS_API_KEY` anywhere else, never pass the key as a prop, never put it in a fetch call.
4. Do not write `fetch` to api.pexels.com in the app. If a call is missing, add it to `media-core`, not to a component.

## Provider

```tsx
<MediaProvider config={{ apiKey: import.meta.env.VITE_PEXELS_API_KEY, defaultPerPage: 24 }}>
  <App />
</MediaProvider>
```
Tests/SSR pass an existing client instead: `<MediaProvider client={client}>`.

## Hooks — pick the right one

| Need | Use | Not |
|---|---|---|
| Search results OR trending, paged | `useMediaFeed({ query, kind, perPage, enabled })` | two separate hooks; `useEffect` + fetch |
| One item by id | `useMediaItem(id, kind)` | `useMediaFeed` then `.find()` |
| Record a view / trigger a download | `useMediaActivity()` | calling `client.trackView` manually |
| React to SDK activity | `useMediaEvents("*" \| "view" \| "download" \| "search" \| "error", cb)` | polling |
| Anything else | `useMediaClient()` escape hatch | adding logic to a component |

`useMediaFeed` with an empty `query` returns curated photos / popular videos. That is
the intended "trending" path — do not branch in the app.

It returns `{ items, loading, loadingMore, error, hasNextPage, totalResults, loadMore, refresh }`.
- `loading` = first page only; `loadingMore` = appending. Render skeletons off `loading`, a footer spinner off `loadingMore`.
- Call `loadMore()` freely; it self-guards on `hasNextPage` and in-flight state.
- `error` is a `MediaError` with `code`: `unauthorized | rate_limited | not_found | network | bad_request | unknown`. Render `unauthorized` as "check your API key" and `rate_limited` as a retry-later message; do not print raw messages as the only UI.

## Search input

Always debounce user input (~400ms) before passing it to `useMediaFeed`; the hook fires
a request per `query` change. Aborts are automatic on change/unmount — never add your own
`AbortController` in a component.

## Events

`media-core` already logs every event to the console. Do not add duplicate `console.log`
calls in the app. To display or forward activity, subscribe:

```tsx
useMediaEvents("*", (event) => setLog((prev) => [event, ...prev].slice(0, 20)));
```

`download` is emitted by `useMediaActivity().download(item, quality?)` — do not construct
the download URL yourself, and do not emit `download` manually.

## Checklist before finishing

- [ ] app imports only `@mediakit/media-react` + `@mediakit/media-ui-react`
- [ ] one `<MediaProvider>`, key referenced once
- [ ] `loading` vs `loadingMore` distinguished in the UI
- [ ] `error.code` mapped to human copy
- [ ] search input debounced
