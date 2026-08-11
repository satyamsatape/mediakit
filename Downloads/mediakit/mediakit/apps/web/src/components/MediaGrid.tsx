import { useGrid } from "@mediakit/media-ui-react";
import type { MediaItem } from "@mediakit/media-react";

interface Props {
  items: MediaItem[];
  getId: (item: MediaItem) => string;
  loading: boolean;
  hasNextPage: boolean;
  onLoadMore: () => void;
  onSelect: (item: MediaItem, index: number) => void;
}

/**
 * App-owned markup + styles. The headless hook supplies behaviour only.
 */
export function MediaGrid({ items, getId, loading, hasNextPage, onLoadMore, onSelect }: Props) {
  const grid = useGrid<MediaItem>({
    items,
    getId,
    loading,
    hasNextPage,
    onLoadMore,
    onSelect,
    label: "Media results",
  });

  if (grid.isEmpty && !loading) return <p className="empty">No results.</p>;

  return (
    <>
      <div {...grid.getGridProps({ className: "grid" })}>
        {grid.entries.map(({ item, id, index }) => (
          <figure key={id} {...grid.getItemProps({ item, index, className: "cell" })}>
            <img
              src={item.src.medium || item.src.thumbnail}
              alt={item.alt}
              loading="lazy"
              style={{ backgroundColor: item.avgColor ?? "#222" }}
            />
            <figcaption>
              {item.kind === "video" ? `▶ ${item.duration}s · ` : ""}
              {item.author.name}
            </figcaption>
          </figure>
        ))}
        <div {...grid.getSentinelProps()} />
      </div>

      <div className="grid-footer">
        {loading && <span>Loading…</span>}
        {hasNextPage && (
          <button {...grid.getLoadMoreProps({ className: "ghost" })}>Load more</button>
        )}
      </div>
    </>
  );
}
