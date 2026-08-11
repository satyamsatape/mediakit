# @mediakit/media-native

React Native adapter for `media-core`. Same hook names and return shapes as
`@mediakit/media-react`, so screens port across platforms by swapping the import.

Differences from the web wrapper (platform idioms only, no logic):

- `useMediaFeed` also returns `refreshing` for `<FlatList refreshing>` / `RefreshControl`.
- `useMediaActivity().download` is `async` and hands the resolved URL to `Linking`
  instead of creating an `<a download>` element. Swap in `expo-file-system` if you
  need a real file write — the SDK event is emitted either way, by the core.

`react-native` is a peer dependency and is not installed in this repo, so this
package is type-checked with `types: []` and is not part of the runnable demo app.
