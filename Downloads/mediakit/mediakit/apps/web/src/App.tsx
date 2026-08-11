import { useCallback, useMemo, useState } from "react";
import {
  useMediaActivity,
  useMediaFeed,
  type MediaItem,
  type MediaKind,
} from "@mediakit/media-react";
import { MediaGrid } from "./components/MediaGrid";
import { MediaLightbox } from "./components/MediaLightbox";
import { ReelsView } from "./components/ReelsView";
import { ActivityLog } from "./components/ActivityLog";
import { useDebouncedValue } from "./useDebouncedValue";

type View = "grid" | "reels";

/**
 * The app is the only module that imports both the data wrapper
 * (@mediakit/media-react) and the UI library (@mediakit/media-ui-react),
 * and it is the only place the two are wired together.
 */
export function App() {
  const [input, setInput] = useState("mountains");
  const [kind, setKind] = useState<MediaKind>("photo");
  const [view, setView] = useState<View>("grid");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const query = useDebouncedValue(input, 400);
  const feed = useMediaFeed({ query, kind, perPage: 24 });
  const { view: trackView, download } = useMediaActivity();

  const getId = useCallback((item: MediaItem) => item.id, []);

  const onSelect = useCallback(
    (_item: MediaItem, index: number) => setOpenIndex(index),
    [],
  );

  const videoItems = useMemo(
    () => feed.items.filter((item) => item.kind === "video"),
    [feed.items],
  );

  return (
    <div className="app">
      <header className="toolbar">
        <h1>MediaKit</h1>

        <input
          className="search"
          type="search"
          value={input}
          placeholder="Search Pexels…"
          aria-label="Search media"
          onChange={(event) => setInput(event.target.value)}
        />

        <fieldset className="segmented">
          <legend className="sr-only">Media type</legend>
          {(["photo", "video"] as const).map((value) => (
            <label key={value} data-checked={kind === value}>
              <input
                type="radio"
                name="kind"
                value={value}
                checked={kind === value}
                onChange={() => {
                  setKind(value);
                  setOpenIndex(null);
                  if (value === "photo") setView("grid");
                }}
              />
              {value === "photo" ? "Photos" : "Videos"}
            </label>
          ))}
        </fieldset>

        {kind === "video" && (
          <button
            type="button"
            className="ghost"
            onClick={() => setView((v) => (v === "grid" ? "reels" : "grid"))}
          >
            {view === "grid" ? "Reels view" : "Grid view"}
          </button>
        )}

        <span className="count">
          {feed.loading
            ? "Loading…"
            : `${feed.items.length} of ${feed.totalResults}`}
        </span>
      </header>

      {feed.error && (
        <p role="alert" className="error">
          {feed.error.code}: {feed.error.message}{" "}
          <button type="button" onClick={feed.refresh}>
            Retry
          </button>
        </p>
      )}

      <main>
        {view === "reels" && kind === "video" ? (
          <ReelsView
            items={videoItems}
            getId={getId}
            onActiveChange={(item) => trackView(item, "reels")}
            onLoadMore={feed.loadMore}
            onDownload={(item) => download(item, "hd")}
          />
        ) : (
          <MediaGrid
            items={feed.items}
            getId={getId}
            loading={feed.loading || feed.loadingMore}
            hasNextPage={feed.hasNextPage}
            onLoadMore={feed.loadMore}
            onSelect={onSelect}
          />
        )}
      </main>

      <MediaLightbox
        items={feed.items}
        index={openIndex}
        onIndexChange={setOpenIndex}
        onClose={() => setOpenIndex(null)}
        onItemView={(item) => trackView(item, "lightbox")}
        onDownload={(item) => download(item)}
      />

      <ActivityLog />
    </div>
  );
}
