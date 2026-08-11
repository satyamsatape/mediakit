import { useState } from "react";
import { useMediaEvents, type MediaEvent } from "@mediakit/media-react";

/**
 * Demonstrates that the app can subscribe to SDK activity independently of the
 * default console listener that media-core attaches.
 */
export function ActivityLog() {
  const [events, setEvents] = useState<MediaEvent[]>([]);

  useMediaEvents("*", (event) => {
    setEvents((prev) => [event, ...prev].slice(0, 20));
  });

  return (
    <aside className="activity" aria-label="SDK activity">
      <h2>Activity</h2>
      <ol>
        {events.map((event, i) => (
          <li key={`${event.at}-${i}`}>
            <code>{event.type}</code>{" "}
            {"item" in event ? event.item.id : "query" in event ? event.query : event.message}
          </li>
        ))}
        {events.length === 0 && <li className="muted">No events yet.</li>}
      </ol>
    </aside>
  );
}
