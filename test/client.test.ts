import { describe, expect, it } from "vitest";
import { createRadonClient } from "../src/client.js";

/** A fake fetch that records the last call and returns a canned JSON body. */
function fakeFetch(body: unknown, init?: { status?: number }) {
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  const fn = (url: string | URL, reqInit?: RequestInit) => {
    calls.push({ url: String(url), init: reqInit });
    return Promise.resolve(
      new Response(JSON.stringify(body), { status: init?.status ?? 200 }),
    );
  };
  return { fn: fn as unknown as typeof fetch, calls };
}

describe("createRadonClient / searchScientist", () => {
  it("POSTs to /scientist/search with the nested body and null token", async () => {
    const { fn, calls } = fakeFetch({
      results: [{ personalData: { orcid: "x" } }],
    });
    const client = createRadonClient({ fetch: fn });

    const out = await client.searchScientist({
      firstName: "Przemysław",
      lastName: "Kowalczewski",
    });

    expect(calls[0]!.url).toBe(
      "https://radon.nauka.gov.pl/opendata/scientist/search",
    );
    expect(calls[0]!.init?.method).toBe("POST");
    const sent = JSON.parse(String(calls[0]!.init?.body));
    expect(sent).toEqual({
      resultNumbers: 10,
      token: null,
      body: { firstName: "Przemysław", lastName: "Kowalczewski" },
    });
    expect(out).toHaveLength(1);
  });

  it("returns [] when results are absent", async () => {
    const { fn } = fakeFetch({ pagination: {} });
    const client = createRadonClient({ fetch: fn });
    expect(await client.searchScientist({ lastName: "Nobody" })).toEqual([]);
  });
});

describe("GET endpoints build person-filtered query strings", () => {
  it("fetchProjects filters by project manager name", async () => {
    const { fn, calls } = fakeFetch({ results: [] });
    const client = createRadonClient({ fetch: fn });
    await client.fetchProjects({ firstName: "Jan", lastName: "Kowalski" });
    const url = new URL(calls[0]!.url);
    expect(url.pathname).toBe("/opendata/polon/projects");
    expect(url.searchParams.get("projectManagerFirstName")).toBe("Jan");
    expect(url.searchParams.get("projectManagerLastName")).toBe("Kowalski");
  });

  it("fetchPatents filters by inventor name", async () => {
    const { fn, calls } = fakeFetch({ results: [] });
    const client = createRadonClient({ fetch: fn });
    await client.fetchPatents({ firstName: "Jan", lastName: "Kowalski" });
    const url = new URL(calls[0]!.url);
    expect(url.pathname).toBe("/opendata/polon/products");
    expect(url.searchParams.get("inventorLastName")).toBe("Kowalski");
  });

  it("fetchArtisticAchievements filters by author name", async () => {
    const { fn, calls } = fakeFetch({ results: [] });
    const client = createRadonClient({ fetch: fn });
    await client.fetchArtisticAchievements({ lastName: "Kowalski" });
    const url = new URL(calls[0]!.url);
    expect(url.pathname).toBe("/opendata/polon/artisticAchievements");
    expect(url.searchParams.get("authorLastName")).toBe("Kowalski");
  });

  it("omits name params that were not provided", async () => {
    const { fn, calls } = fakeFetch({ results: [] });
    const client = createRadonClient({ fetch: fn });
    await client.fetchProjects({ lastName: "Kowalski" });
    const url = new URL(calls[0]!.url);
    expect(url.searchParams.has("projectManagerFirstName")).toBe(false);
  });
});

describe("client error + config behaviour", () => {
  it("throws on a non-ok HTTP status", async () => {
    const { fn } = fakeFetch({ message: "boom" }, { status: 500 });
    const client = createRadonClient({ fetch: fn });
    await expect(client.fetchProjects({ lastName: "X" })).rejects.toThrow(
      /500/,
    );
  });

  it("honours a custom baseUrl", async () => {
    const { fn, calls } = fakeFetch({ results: [] });
    const client = createRadonClient({
      fetch: fn,
      baseUrl: "https://proxy.local/rad",
    });
    await client.fetchProjects({ lastName: "X" });
    expect(calls[0]!.url).toContain("https://proxy.local/rad/polon/projects");
  });
});
