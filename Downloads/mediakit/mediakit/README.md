# MediaKit — headless media SDK + component library

Monorepo: framework-agnostic core, thin per-platform wrappers, independent headless
UI libraries, and one web app that wires them together. Data source: Pexels.

```
apps/web  ──► @mediakit/media-react  ──► @mediakit/media-core
   └──────►  @mediakit/media-ui-react        (wrappers are the ONLY core importers)
(RN side: media-native ──► media-core ; media-ui-native is standalone)
```

| Package | Contains | Never imports |
|---|---|---|
| `packages/media-core` | Pexels client, auth, types, errors, cache+de-dupe, event emitter | React, DOM, RN |
| `packages/media-react` | provider + 5 hooks | UI packages |
| `packages/media-native` | same contract, RN idioms | UI packages |
| `packages/media-ui-react` | headless Grid / Lightbox / ReelSwiper | core, wrappers |
| `packages/media-ui-native` | RN equivalents | core, wrappers |
| `apps/web` | the only place both sides meet | — |
| `skills/` | two SKILL.md docs for AI coding tools | — |

## Run it

```bash
npm install
cp apps/web/.env.example apps/web/.env   # add a free key from pexels.com/api
npm run dev            # http://localhost:5173
npm run typecheck
npm test               # core unit tests, stubbed fetch, no key needed (Node >= 22.6)
```

Workspace packages are consumed as TypeScript source (aliased in `vite.config.ts` and
`tsconfig`), so there is no per-package build step.

## What the app demonstrates

Search bar (debounced) → infinite-scroll grid → lightbox with focus trap and arrow-key
navigation → reels view for video results with active-slide detection → a live activity
panel subscribed to SDK events independently of the default console listener.

## Design decisions

- **Auth**: the key is captured in a closure inside `MediaClient`; only `HttpClient.authHeaders()`
  reads it. It is never a public property, never a prop, never re-read in the app.
- **One feed hook, not two**: search and trending differ only by argument, so `useMediaFeed`
  covers both. Fewer hooks, one loading/error contract.
- **Events**: a typed union (`view | download | search | error`) through a 40-line emitter.
  A console listener is attached by default and can be disabled with `logEvents: false`.
- **Genuinely headless UI**: prop-getters that merge handlers/`className`/`style`, generic over `T`.
  The only CSS the library emits is the two structurally-required scroll-snap declarations.
- **Caching**: TTL cache + single-flight, so React StrictMode double-effects and concurrent
  identical requests cost one network call.

## Scoping — what was cut and why

- No package build/publish pipeline (tsup/rollup) — source consumption proves the boundaries
  just as well and saved ~2h.
- `media-native` / `media-ui-native` ship as typed source without a runnable Expo app; RN is a
  peer dep. Building and screenshotting a native app was the lowest-information-per-hour item.
- Video in the lightbox is a plain `<video controls>`, no custom player, no HLS.
- Tests cover `media-core` only (mapping, de-dupe, error codes, events) — that is where the
  logic lives; the wrappers are adapters and the UI is behaviour I verified by hand.
- No virtualisation in the grid; fine to a few hundred items, would need it beyond that.

## AI assistance

- **AI-assisted**: boilerplate for the Pexels response mappers, the RN mirrors of the wrapper
  and UI packages (generated from the web versions, then reviewed), CSS, and README prose.
- **Hand-written / heavily reworked**: the package boundary design, the emitter and error-code
  taxonomy, the cache single-flight logic, and all three prop-getter APIs — first-pass AI output
  produced styled components with props rather than real headless hooks.
- **How the skills were used**: `skills/data-wiring` and `skills/ui-components` were loaded into
  the assistant before building `apps/web`. Without them the assistant imported `media-core`
  directly into a component and re-implemented `onClick`/`role` next to the getters; with them it
  routed everything through `useMediaFeed`/`useMediaActivity` and passed props *into* the getters.
  Both docs end with a checklist because that is the part that measurably changed the output.
