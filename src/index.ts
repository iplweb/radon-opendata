export { normalizeOrcid, orcidMatches } from "./orcid.js";
export {
  createRadonClient,
  DEFAULT_BASE_URL,
  type RadonClient,
  type RadonClientOptions,
} from "./client.js";
export {
  pickScientistByOrcid,
  filterProjectsByOrcid,
  filterPatentsByOrcid,
  filterAchievementsByOrcid,
} from "./selectors.js";
export {
  extractScientistCv,
  extractProject,
  extractPatent,
  extractArtisticAchievement,
  type CvData,
  type ProjectData,
  type PatentData,
  type AchievementData,
} from "./extractors.js";
export {
  fetchAchievementsByOrcid,
  type AchievementsResult,
  type AchievementsQuery,
  type AchievementsOptions,
} from "./aggregate.js";
export type * from "./types.js";
