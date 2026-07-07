import { describe, expect, it, vi } from "vitest";
import { fetchAchievementsByOrcid } from "../src/aggregate.js";
import type { RadonClient } from "../src/client.js";
import type {
  ArtisticAchievement,
  Patent,
  Project,
  Scientist,
} from "../src/types.js";

const ME = "0000-0002-0153-4624";
const OTHER = "0000-0002-4977-3923";

function stubClient(over: Partial<RadonClient> = {}): RadonClient {
  return {
    searchScientist: async () => [],
    fetchProjects: async () => [],
    fetchPatents: async () => [],
    fetchArtisticAchievements: async () => [],
    ...over,
  };
}

describe("fetchAchievementsByOrcid", () => {
  it("verifies each dataset by ORCID and extracts render-ready data", async () => {
    const scientists: Scientist[] = [
      { personalData: { orcid: OTHER } },
      { personalData: { orcid: ME }, calculatedEduLevel: "dr hab. inż." },
    ];
    const projects: Project[] = [
      { projectTitlePl: "Mine", projectManagers: [{ ORCID: ME }] },
      { projectTitlePl: "Theirs", projectManagers: [{ ORCID: OTHER }] },
    ];
    const patents: Patent[] = [
      {
        productTitles: [{ value: "Pat" }],
        inventors: [{ persons: [{ relatedOrcid: ME }] }],
      },
    ];
    const achievements: ArtisticAchievement[] = [
      { title: "Art", authors: [{ orcid: ME }] },
    ];

    const client = stubClient({
      searchScientist: async () => scientists,
      fetchProjects: async () => projects,
      fetchPatents: async () => patents,
      fetchArtisticAchievements: async () => achievements,
    });

    const out = await fetchAchievementsByOrcid(client, {
      firstName: "Przemysław",
      lastName: "Kowalczewski",
      orcid: ME,
    });

    expect(out.cv?.level).toBe("dr hab. inż.");
    expect(out.projects.map((p) => p.title)).toEqual(["Mine"]);
    expect(out.patents).toHaveLength(1);
    expect(out.artisticAchievements.map((a) => a.title)).toEqual(["Art"]);
    expect(out.hasAny).toBe(true);
  });

  it("degrades gracefully: a rejected endpoint yields empty, others survive", async () => {
    const onError = vi.fn();
    const client = stubClient({
      searchScientist: async () => [
        { personalData: { orcid: ME }, calculatedEduLevel: "dr" },
      ],
      fetchProjects: async () => {
        throw new Error("network down");
      },
    });

    const out = await fetchAchievementsByOrcid(
      client,
      { lastName: "K", orcid: ME },
      { onError },
    );

    expect(out.cv?.level).toBe("dr");
    expect(out.projects).toEqual([]);
    expect(onError).toHaveBeenCalledWith("projects", expect.any(Error));
    expect(out.hasAny).toBe(true);
  });

  it("reports cv=null and hasAny=false when nothing matches", async () => {
    const client = stubClient({
      searchScientist: async () => [{ personalData: { orcid: OTHER } }],
    });
    const out = await fetchAchievementsByOrcid(client, {
      lastName: "K",
      orcid: ME,
    });
    expect(out.cv).toBeNull();
    expect(out.hasAny).toBe(false);
  });
});
