import React, { createContext, useContext, useEffect, useMemo, useRef } from "react";
import {
  configureMedia,
  MediaClient,
  type MediaConfig,
  type MediaEvent,
  type MediaEventType,
} from "@mediakit/media-core";

const MediaContext = createContext<MediaClient | null>(null);

export interface MediaProviderProps {
  /** Either pass a config (provider owns the client) ... */
  config?: MediaConfig;
  /** ... or pass an already-created client (tests, SSR, shared instance). */
  client?: MediaClient;
  children: React.ReactNode;
}

/**
 * Adapts the core client to React's lifecycle. No business logic lives here:
 * it constructs, shares and disposes a MediaClient, nothing more.
 */
export function MediaProvider({ config, client, children }: MediaProviderProps) {
  const owned = useRef<MediaClient | null>(null);

  const value = useMemo(() => {
    if (client) return client;
    if (!config) throw new Error("<MediaProvider> requires either `config` or `client`");
    owned.current = configureMedia(config);
    return owned.current;
    // Recreate only when the key/base URL actually change.
  }, [client, config?.apiKey, config?.baseUrl]);

  useEffect(() => () => owned.current?.dispose(), []);

  return <MediaContext.Provider value={value}>{children}</MediaContext.Provider>;
}

/** Access the raw core client. Escape hatch for anything the hooks don't cover. */
export function useMediaClient(): MediaClient {
  const client = useContext(MediaContext);
  if (!client) throw new Error("useMediaClient() must be used inside <MediaProvider>");
  return client;
}

/**
 * Subscribe to SDK activity events for the lifetime of the component.
 * Pass "*" to receive every event.
 */
export function useMediaEvents<T extends MediaEventType | "*">(
  type: T,
  listener: (event: MediaEvent) => void,
): void {
  const client = useMediaClient();
  const ref = useRef(listener);
  ref.current = listener;

  useEffect(() => {
    const off = (client.on as (t: string, l: (e: MediaEvent) => void) => () => void)(
      type as string,
      (event) => ref.current(event),
    );
    return off;
  }, [client, type]);
}
