// Run with: node --test packages/media-core/test/*.test.mjs
// (Uses a stub fetch, so no API key and no network are required.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

const { configureMedia, MediaEmitter } = await import("./harness.mjs");

test("emitter delivers typed events and unsubscribes", () => {
  const emitter = new MediaEmitter();
  const seen = [];
  const off = emitter.on("view", (e) => seen.push(e));
  emitter.emit({ type: "view", at: 1, item: { id: "a" } });
  off();
  emitter.emit({ type: "view", at: 2, item: { id: "b" } });
  assert.equal(seen.length, 1);
});

test("search maps photos and de-dupes concurrent identical requests", async () => {
  let calls = 0;
  const fetchImpl = async () => {
    calls += 1;
    return new Response(
      JSON.stringify({
        page: 1,
        per_page: 1,
        total_results: 100,
        next_page: "http://next",
        photos: [
          {
            id: 1,
            width: 100,
            height: 50,
            url: "u",
            photographer: "p",
            photographer_url: "pu",
            avg_color: "#fff",
            alt: "alt",
            src: { original: "o", large2x: "l2", large: "l", medium: "m", small: "s", tiny: "t" },
          },
        ],
      }),
      { status: 200 },
    );
  };
  const client = configureMedia({ apiKey: "k", fetchImpl, logEvents: false });
  const [a, b] = await Promise.all([
    client.search({ query: "cats" }),
    client.search({ query: "cats" }),
  ]);
  assert.equal(calls, 1, "identical concurrent requests share one fetch");
  assert.equal(a.items[0].id, "1");
  assert.equal(a.items[0].aspectRatio, 2);
  assert.equal(b.hasNextPage, true);
});

test("401 becomes a MediaError with code unauthorized", async () => {
  const fetchImpl = async () => new Response("nope", { status: 401 });
  const client = configureMedia({ apiKey: "bad", fetchImpl, logEvents: false });
  await assert.rejects(() => client.list({}), (err) => err.code === "unauthorized");
});

test("resolveDownload emits a download event", () => {
  const client = configureMedia({ apiKey: "k", fetchImpl: async () => new Response("{}"), logEvents: false });
  const events = [];
  client.on("download", (e) => events.push(e));
  const item = { id: "9", kind: "photo", src: { original: "big.jpg" }, videoFiles: [] };
  const url = client.resolveDownload(item);
  assert.equal(url, "big.jpg");
  assert.equal(events.length, 1);
});
