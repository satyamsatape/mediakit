# @mediakit/media-ui-native

Headless RN counterparts of `media-ui-react`. Same three primitives, RN idioms,
no `StyleSheet`, no imports from `media-core` or the wrappers.

- `useGrid` → `getListProps()` for a `<FlatList numColumns>`, `getItemProps()` for a `<Pressable>`
- `useLightbox` → `getModalProps()` for `<Modal>` (hardware back handled through `onRequestClose`), backdrop/close/prev/next getters
- `useReelSwiper` → paging `<FlatList>` props with a stable `viewabilityConfig`, `getItemLayout`, and `scrollTo(index)`

```tsx
const reel = useReelSwiper({ items, getId: (i) => i.id, itemHeight: height, onActiveChange });

<FlatList
  {...reel.getListProps()}
  renderItem={({ item, index }) => (
    <View {...reel.getSlideProps({ item, index })}>
      <Video source={{ uri: item.url }} paused={!reel.isActive(index)} />
    </View>
  )}
/>
```

`react-native` is a peer dependency and is not installed here, so this package is
shipped as source and type-checked without RN types.
