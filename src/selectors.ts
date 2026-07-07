import { orcidMatches } from "./orcid.js";
import type {
  ArtisticAchievement,
  Patent,
  Project,
  Scientist,
} from "./types.js";

/**
 * From name-search results, pick the one scientist whose ORCID matches — this
 * is what disambiguates homonyms (two "Jan Kowalski"s have different ORCIDs).
 * Returns `null` when none match.
 */
export function pickScientistByOrcid(
  list: Scientist[],
  orcid: string | null | undefined,
): Scientist | null {
  return list.find((s) => orcidMatches(s.personalData?.orcid, orcid)) ?? null;
}

/** Keep projects where a project manager's ORCID matches. */
export function filterProjectsByOrcid(
  list: Project[],
  orcid: string | null | undefined,
): Project[] {
  return list.filter((p) =>
    (p.projectManagers ?? []).some((m) => orcidMatches(m.ORCID, orcid)),
  );
}

/**
 * Keep patents where an inventor's `relatedOrcid` matches. Patents whose
 * inventors carry no ORCID cannot be verified and are dropped.
 */
export function filterPatentsByOrcid(
  list: Patent[],
  orcid: string | null | undefined,
): Patent[] {
  return list.filter((p) =>
    (p.inventors ?? []).some((inv) =>
      (inv.persons ?? []).some((person) =>
        orcidMatches(person.relatedOrcid, orcid),
      ),
    ),
  );
}

/** Keep artistic achievements where an author's ORCID matches. */
export function filterAchievementsByOrcid(
  list: ArtisticAchievement[],
  orcid: string | null | undefined,
): ArtisticAchievement[] {
  return list.filter((a) =>
    (a.authors ?? []).some((author) => orcidMatches(author.orcid, orcid)),
  );
}
