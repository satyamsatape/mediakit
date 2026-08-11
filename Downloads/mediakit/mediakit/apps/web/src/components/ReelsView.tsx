import { useReelSwiper } from "@mediakit/media-ui-react";
import type { MediaItem } from "@mediakit/media-react";

interface Props {
  items: MediaItem[];
  getId: (item: MediaItem) => string;
  onActiveChange: (item: MediaItem) => void;
  onLoadMore: () => void;
  onDownload: (item: MediaItem) => void;
}

export function ReelsView({ items, getId, onActiveChange, onLoadMore, onDownload }: Props) {
  const reel = useReelSwiper<MediaItem>({
    items,
    getId,
    onActiveChange: (item) => onActiveChange(item),
    onLoadMore,
  });

  if (items.length === 0) return <p className="empty">Search for videos to see reels.</p>;

  return (
    <div {...reel.getContainerProps({ className: "reels" })}>
      {items.map((item, index) => (
        <section key={item.id} {...reel.getSlideProps({ item, index, className: "reel" })}>
          <video
            src={item.src.medium}
            poster={item.src.thumbnail}
            muted
            loop
            playsInline
            autoPlay={reel.isActive(index)}
            // Only the active slide plays; everything else stays paused.
            ref={(node) => {
              if (!node) return;
              if (reel.isActive(index)) void node.play().catch(() => undefined);
              else node.pause();
            }}
          />
          <div className="reel-meta">
            <strong>{item.author.name}</strong>
            <button type="button" className="ghost" onClick={() => onDownload(item)}>
              Download
            </button>
          </div>
        </section>
      ))}
    </div>
  );
}
