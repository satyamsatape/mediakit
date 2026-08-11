import type { MediaItem, Page, VideoFile } from "./types";

/** Raw Pexels payload shapes (only the fields we consume). */
export interface PexelsPhoto {
  id: number;
  width: number;
  height: number;
  url: string;
  photographer: string;
  photographer_url: string;
  avg_color: string | null;
  alt: string | null;
  src: {
    original: string;
    large2x: string;
    large: string;
    medium: string;
    small: string;
    tiny: string;
  };
}

export interface PexelsVideo {
  id: number;
  width: number;
  height: number;
  url: string;
  duration: number;
  image: string;
  user: { name: string; url: string };
  video_files: Array<{
    id: number;
    quality: string | null;
    file_type: string;
    width: number | null;
    height: number | null;
    link: string;
  }>;
}

export interface PexelsListResponse<T> {
  page: number;
  per_page: number;
  total_results?: number;
  next_page?: string;
  photos?: T[];
  videos?: T[];
}

const ratio = (w: number, h: number) => (h > 0 ? w / h : 1);

export function mapPhoto(photo: PexelsPhoto): MediaItem {
  return {
    id: String(photo.id),
    kind: "photo",
    width: photo.width,
    height: photo.height,
    aspectRatio: ratio(photo.width, photo.height),
    alt: photo.alt || `Photo by ${photo.photographer}`,
    avgColor: photo.avg_color ?? null,
    duration: null,
    author: { name: photo.photographer, url: photo.photographer_url ?? null },
    pageUrl: photo.url,
    src: {
      original: photo.src.original,
      large: photo.src.large2x || photo.src.large,
      medium: photo.src.medium,
      small: photo.src.small,
      thumbnail: photo.src.tiny,
    },
    videoFiles: [],
  };
}

export function mapVideo(video: PexelsVideo): MediaItem {
  const files: VideoFile[] = [...video.video_files]
    .map((f) => ({
      id: String(f.id),
      quality: (f.quality ?? "sd") as VideoFile["quality"],
      fileType: f.file_type,
      width: f.width,
      height: f.height,
      link: f.link,
    }))
    .sort((a, b) => (b.width ?? 0) - (a.width ?? 0));

  const best = files[0]?.link ?? "";
  const smallest = files[files.length - 1]?.link ?? best;

  return {
    id: String(video.id),
    kind: "video",
    width: video.width,
    height: video.height,
    aspectRatio: ratio(video.width, video.height),
    alt: `Video by ${video.user?.name ?? "unknown"}`,
    avgColor: null,
    duration: video.duration,
    author: { name: video.user?.name ?? "unknown", url: video.user?.url ?? null },
    pageUrl: video.url,
    src: {
      original: best,
      large: best,
      medium: smallest,
      small: smallest,
      thumbnail: video.image,
    },
    videoFiles: files,
  };
}

export function mapPage<T extends PexelsPhoto | PexelsVideo>(
  response: PexelsListResponse<T>,
  map: (raw: T) => MediaItem,
): Page<MediaItem> {
  const raw = response.photos ?? response.videos ?? [];
  const page = response.page ?? 1;
  const hasNextPage = Boolean(response.next_page);
  return {
    items: raw.map(map),
    page,
    perPage: response.per_page ?? raw.length,
    totalResults: response.total_results ?? raw.length,
    hasNextPage,
    nextPage: hasNextPage ? page + 1 : null,
  };
}
