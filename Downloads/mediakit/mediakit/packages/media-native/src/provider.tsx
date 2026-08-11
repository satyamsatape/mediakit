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
  config?: MediaConfig;
  client?: MediaClient;
  children: React.ReactNode;
}

/**
 * React Native provider. Identical contract to media-react; kept as its own
 * package so the native app never pulls DOM-flavoured code into its bundle.
 */
export function MediaProvider({ config, client, children }: MediaProviderProps) {
  const owned = useRef<MediaClient | null>(null);

  const value = useMemo(() => {
    if (client) return client;
    if (!config) throw new Error("<MediaProvider> requires either `config` or `client`");
    owned.current = configureMedia(config);
    return owned.current;
  }, [client, config?.apiKey, config?.baseUrl]);

  useEffect(() => () => owned.current?.dispose(), []);

  return <MediaContext.Provider value={value}>{children}</MediaContext.Provider>;
}

export function useMediaClient(): MediaClient {
  const client = useContext(MediaContext);
  if (!client) throw new Error("useMediaClient() must be used inside <MediaProvider>");
  return client;
}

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
