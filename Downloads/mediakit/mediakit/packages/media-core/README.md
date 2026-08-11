# @mediakit/media-core

Framework-agnostic Pexels SDK. Zero UI, zero React, zero DOM APIs beyond `fetch`.

```ts
import { configureMedia } from "@mediakit/media-core";

const media = configureMedia({ apiKey: process.env.PEXELS_API_KEY! });

const off = media.on("download", (e) => analytics.track("download", { id: e.item.id }));

const page = await media.search({ query: "surfing", kind: "video", perPage: 24 });
media.trackView(page.items[0], "grid");
const url = media.resolveDownload(page.items[0], "hd"); // emits `download`
off();
```

## Surface

| Method | Purpose |
|---|---|
| `search(params)` | Paged search for photos or videos |
| `list(params)` | Curated photos / popular videos (trending) |
| `get({ id, kind })` | Single item |
| `trackView(item, context?)` | Emits a `view` event |
| `resolveDownload(item, quality?)` | Returns best URL and emits `download` |
| `on / once / off / emit` | Event emitter |
| `clearCache() / dispose()` | Lifecycle |

## Design notes

- **Auth**: the key is captured in a closure inside `MediaClient` and only ever read by `HttpClient.authHeaders()`. No other module receives it and it is not a public property.
- **Caching**: `MemoryCache` is cache-aside with TTL *and* single-flight de-dupe, so N concurrent identical requests produce one network call.
- **Errors**: every failure becomes a `MediaError` with a stable `code` (`unauthorized | rate_limited | not_found | network | aborted | bad_request | unknown`), and non-abort failures also emit an `error` event.
- **Portability**: `fetchImpl` is injectable, so the same client runs in a CLI, a Cloudflare Worker, Node, or React Native.
