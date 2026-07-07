import type { RadonClient } from "./client.js";
import type { NameQuery } from "./types.js";
import {
  extractArtisticAchievement,
  extractPatent,
  extractProject,
  extractScientistCv,
  type AchievementData,
  type CvData,
  type PatentData,
  type ProjectData,
} from "./extractors.js";
import {
  filterAchievementsByOrcid,
  filterPatentsByOrcid,
  filterProjectsByOrcid,
  pickScientistByOrcid,
} from "./selectors.js";
export interface AchievementsResult {
  /** CV of the ORCID-matched scientist, or `null` if none matched. */
  cv: CvData | null;
  projects: ProjectData[];
  patents: PatentData[];
  artisticAchievements: AchievementData[];
  /** `true` if any dataset produced at least one item (or a CV). */
  hasAny: boolean;
}

export interface AchievementsQuery {
  firstName?: string;
  lastName?: string;
  /** The author's ORCID — the hard verification key. */
  orcid: string;
}

export interface AchievementsOptions {
  /** Called once per endpoint that failed; the endpoint still degrades to empty. */
  onError?: (endpoint: string, error: unknown) => void;
}

/**
 * One-shot: search RAD-on by name across scientist/projects/patents/artistic
 * achievements in parallel, keep only records the ORCID confirms, and return
 * flat render-ready data. Any failing endpoint degrades to empty (reported via
 * `options.onError`) without failing the whole call.
 */
export async function fetchAchievementsByOrcid(
  client: RadonClient,
  query: AchievementsQuery,
  options: AchievementsOptions = {},
): Promise<AchievementsResult> {
  const name: NameQuery = {
    firstName: query.firstName,
    lastName: query.lastName,
  };
  const report = (endpoint: string, error: unknown) => {
    options.onError?.(endpoint, error);
  };

  const [scientists, projects, patents, achievements] = await Promise.all([
    safe("scientist", () => client.searchScientist(name), report),
    safe("projects", () => client.fetchProjects(name), report),
    safe("patents", () => client.fetchPatents(name), report),
    safe(
      "artisticAchievements",
      () => client.fetchArtisticAchievements(name),
      report,
    ),
  ]);

  const matched = pickScientistByOrcid(scientists, query.orcid);
  const cv = matched ? extractScientistCv(matched) : null;
  const projectData = filterProjectsByOrcid(projects, query.orcid).map(
    extractProject,
  );
  const patentData = filterPatentsByOrcid(patents, query.orcid).map(
    extractPatent,
  );
  const achievementData = filterAchievementsByOrcid(
    achievements,
    query.orcid,
  ).map(extractArtisticAchievement);

  return {
    cv,
    projects: projectData,
    patents: patentData,
    artisticAchievements: achievementData,
    hasAny:
      cv !== null ||
      projectData.length > 0 ||
      patentData.length > 0 ||
      achievementData.length > 0,
  };
}

async function safe<T>(
  endpoint: string,
  run: () => Promise<T[]>,
  report: (endpoint: string, error: unknown) => void,
): Promise<T[]> {
  try {
    return await run();
  } catch (error) {
    report(endpoint, error);
    return [];
  }
}
