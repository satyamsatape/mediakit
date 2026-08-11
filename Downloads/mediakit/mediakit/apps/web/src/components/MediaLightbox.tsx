import { useLightbox } from "@mediakit/media-ui-react";
import type { MediaItem } from "@mediakit/media-react";

interface Props {
  items: MediaItem[];
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  onItemView: (item: MediaItem) => void;
  onDownload: (item: MediaItem) => void;
}

export function MediaLightbox({
  items,
  index,
  onIndexChange,
  onClose,
  onItemView,
  onDownload,
}: Props) {
  const lightbox = useLightbox<MediaItem>({
    items,
    index,
    onIndexChange,
    onClose,
    onItemView: (item) => onItemView(item),
  });

  if (!lightbox.isOpen || !lightbox.item) return null;
  const item = lightbox.item;

  return (
    <div {...lightbox.getOverlayProps({ className: "overlay" })}>
      <div
        {...lightbox.getDialogProps({
          className: "dialog",
          "aria-label": item.alt,
        })}
      >
        {item.kind === "video" ? (
          <video src={item.src.original} poster={item.src.thumbnail} controls autoPlay loop />
        ) : (
          <img src={item.src.large} alt={item.alt} />
        )}

        <footer className="dialog-bar">
          <span>
            {item.author.name} · {lightbox.index + 1}/{items.length}
          </span>
          <div className="dialog-actions">
            <button {...lightbox.getPrevButtonProps({ className: "ghost" })}>Prev</button>
            <button {...lightbox.getNextButtonProps({ className: "ghost" })}>Next</button>
            <button type="button" className="ghost" onClick={() => onDownload(item)}>
              Download
            </button>
            <button {...lightbox.getCloseButtonProps({ className: "ghost" })}>Close</button>
          </div>
        </footer>
      </div>
    </div>
  );
}
