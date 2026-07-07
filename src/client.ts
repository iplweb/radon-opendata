import type {
  ArtisticAchievement,
  NameQuery,
  Patent,
  Project,
  RadonResponse,
  Scientist,
} from "./types.js";

export interface RadonClientOptions {
  /** API base, without trailing slash. Point this at a proxy if you need one. */
  baseUrl?: string;
  /** Inject a `fetch` implementation (tests, Node < 18, custom agents). */
  fetch?: typeof fetch;
}

export interface RadonClient {
  /** Integrated `scientist` service — CV: degrees, titles, employment (+ORCID). */
  searchScientist(query: NameQuery): Promise<Scientist[]>;
  /** POL-on projects where the person is a project manager. */
  fetchProjects(query: NameQuery): Promise<Project[]>;
  /** POL-on patents / protection rights where the person is an inventor. */
  fetchPatents(query: NameQuery): Promise<Patent[]>;
  /** POL-on artistic achievements where the person is an author. */
  fetchArtisticAchievements(query: NameQuery): Promise<ArtisticAchievement[]>;
}

export const DEFAULT_BASE_URL = "https://radon.nauka.gov.pl/opendata";

/** Create a RAD-on OpenData client. Stateless; safe to reuse. */
export function createRadonClient(
  options: RadonClientOptions = {},
): RadonClient {
  const baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
  const doFetch = options.fetch ?? globalThis.fetch;
  if (typeof doFetch !== "function") {
    throw new Error(
      "radon-opendata: no fetch available — pass options.fetch on this platform.",
    );
  }

  async function unwrap<T>(res: Response, endpoint: string): Promise<T[]> {
    if (!res.ok) {
      throw new Error(
        `radon-opendata: ${endpoint} returned HTTP ${res.status}`,
      );
    }
    const data = (await res.json()) as RadonResponse<T>;
    return Array.isArray(data?.results) ? data.results : [];
  }

  function get<T>(
    path: string,
    params: Record<string, string | undefined>,
    resultNumbers: number,
  ): Promise<T[]> {
    const url = new URL(`${baseUrl}${path}`);
    url.searchParams.set("resultNumbers", String(resultNumbers));
    for (const [key, value] of Object.entries(params)) {
      if (value != null && value !== "") url.searchParams.set(key, value);
    }
    return doFetch(url.toString()).then((res) => unwrap<T>(res, path));
  }

  return {
    async searchScientist(query) {
      const body: Record<string, string> = {};
      if (query.firstName) body.firstName = query.firstName;
      if (query.lastName) body.lastName = query.lastName;
      const res = await doFetch(`${baseUrl}/scientist/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resultNumbers: query.resultNumbers ?? 10,
          token: null,
          body,
        }),
      });
      return unwrap<Scientist>(res, "/scientist/search");
    },

    fetchProjects(query) {
      return get<Project>(
        "/polon/projects",
        {
          projectManagerFirstName: query.firstName,
          projectManagerLastName: query.lastName,
        },
        query.resultNumbers ?? 50,
      );
    },

    fetchPatents(query) {
      return get<Patent>(
        "/polon/products",
        {
          inventorFirstName: query.firstName,
          inventorLastName: query.lastName,
        },
        query.resultNumbers ?? 50,
      );
    },

    fetchArtisticAchievements(query) {
      return get<ArtisticAchievement>(
        "/polon/artisticAchievements",
        {
          authorFirstName: query.firstName,
          authorLastName: query.lastName,
        },
        query.resultNumbers ?? 50,
      );
    },
  };
}
