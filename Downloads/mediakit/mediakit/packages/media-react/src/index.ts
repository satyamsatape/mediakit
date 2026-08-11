export { MediaProvider, useMediaClient, useMediaEvents, type MediaProviderProps } from "./provider";
export {
  useMediaFeed,
  useMediaItem,
  useMediaActivity,
  type MediaFeed,
  type AsyncState,
  type UseMediaFeedOptions,
  type UseMediaItemResult,
} from "./hooks";
/** Re-exported types so apps don't need a direct media-core dependency. */
export type {
  MediaItem,
  MediaKind,
  MediaSource,
  VideoFile,
  Page,
  MediaEvent,
  MediaEventType,
  MediaConfig,
} from "@mediakit/media-core";
export { MediaError } from "@mediakit/media-core";
