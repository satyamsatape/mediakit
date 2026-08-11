import type { MediaItem } from "./types";

/**
 * Activity events emitted by the SDK.
 * Add new members here; the union keeps listeners exhaustively typed.
 */
export type MediaEvent =
  | { type: "view"; at: number; item: MediaItem; context?: string }
  | { type: "download"; at: number; item: MediaItem; url: string; quality?: string }
  | { type: "search"; at: number; query: string; kind: string; page: number }
  | { type: "error"; at: number; code: string; message: string };

export type MediaEventType = MediaEvent["type"];
export type MediaEventOf<T extends MediaEventType> = Extract<MediaEvent, { type: T }>;
export type Listener<T extends MediaEventType = MediaEventType> = (
  event: MediaEventOf<T>,
) => void;
/** Every subscribe call returns an unsubscribe function. */
export type Unsubscribe = () => void;

/**
 * Tiny synchronous emitter. No deps, no DOM, safe on any JS runtime.
 * A throwing listener never breaks other listeners or the caller.
 */
export class MediaEmitter {
  private listeners = new Map<MediaEventType | "*", Set<Listener<never>>>();

  on<T extends MediaEventType>(type: T, listener: Listener<T>): Unsubscribe;
  on(type: "*", listener: (event: MediaEvent) => void): Unsubscribe;
  on(type: MediaEventType | "*", listener: (event: never) => void): Unsubscribe {
    const set = this.listeners.get(type) ?? new Set();
    set.add(listener as Listener<never>);
    this.listeners.set(type, set);
    return () => this.off(type, listener);
  }

  once<T extends MediaEventType>(type: T, listener: Listener<T>): Unsubscribe {
    const off = this.on(type, ((event: MediaEventOf<T>) => {
      off();
      listener(event);
    }) as Listener<T>);
    return off;
  }

  off(type: MediaEventType | "*", listener: (event: never) => void): void {
    this.listeners.get(type)?.delete(listener as Listener<never>);
  }

  emit(event: MediaEvent): void {
    const targets = [
      ...(this.listeners.get(event.type) ?? []),
      ...(this.listeners.get("*") ?? []),
    ];
    for (const listener of targets) {
      try {
        (listener as (e: MediaEvent) => void)(event);
      } catch (err) {
        // A broken listener must never break the SDK call that emitted.
        // eslint-disable-next-line no-console
        console.error("[media-core] event listener threw", err);
      }
    }
  }

  clear(): void {
    this.listeners.clear();
  }
}

/** Default listener: logs every event. Attached unless `logEvents: false`. */
export const consoleLogListener = (event: MediaEvent): void => {
  // eslint-disable-next-line no-console
  console.log(`[media-core] ${event.type}`, event);
};
