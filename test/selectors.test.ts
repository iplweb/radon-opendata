import { describe, expect, it } from "vitest";
import {
  filterAchievementsByOrcid,
  filterPatentsByOrcid,
  filterProjectsByOrcid,
  pickScientistByOrcid,
} from "../src/selectors.js";
import type {
  ArtisticAchievement,
  Patent,
  Project,
  Scientist,
} from "../src/types.js";

const ME = "0000-0002-0153-4624";
const OTHER = "0000-0002-4977-3923";

describe("pickScientistByOrcid", () => {
  const list: Scientist[] = [
    { personalData: { lastName: "Kowalczewski", orcid: OTHER } },
    { personalData: { lastName: "Kowalczewski", orcid: ME } },
  ];

  it("returns the record whose ORCID matches, ignoring the homonym", () => {
    expect(pickScientistByOrcid(list, ME)?.personalData?.orcid).toBe(ME);
  });

  it("returns null when nobody matches", () => {
    expect(pickScientistByOrcid(list, "0000-0000-0000-0000")).toBeNull();
  });
});

describe("filterProjectsByOrcid (matches projectManagers[].ORCID)", () => {
  const projects: Project[] = [
    { projectTitlePl: "Mine", projectManagers: [{ lastName: "K", ORCID: ME }] },
    {
      projectTitlePl: "Theirs",
      projectManagers: [{ lastName: "K", ORCID: OTHER }],
    },
  ];

  it("keeps only projects managed by the matching ORCID", () => {
    const out = filterProjectsByOrcid(projects, ME);
    expect(out.map((p) => p.projectTitlePl)).toEqual(["Mine"]);
  });
});

describe("filterPatentsByOrcid (matches inventors[].persons[].relatedOrcid)", () => {
  const patents: Patent[] = [
    {
      productTitles: [{ code: "polski", value: "Mine" }],
      inventors: [{ persons: [{ lastName: "K", relatedOrcid: ME }] }],
    },
    {
      productTitles: [{ code: "polski", value: "Theirs" }],
      inventors: [{ persons: [{ lastName: "K", relatedOrcid: OTHER }] }],
    },
  ];

  it("keeps only patents whose inventor ORCID matches", () => {
    const out = filterPatentsByOrcid(patents, ME);
    expect(out).toHaveLength(1);
    expect(out[0]!.productTitles?.[0]?.value).toBe("Mine");
  });

  it("drops patents whose inventor has no ORCID (unverifiable)", () => {
    const noOrcid: Patent[] = [
      {
        productTitles: [{ value: "X" }],
        inventors: [{ persons: [{ lastName: "K" }] }],
      },
    ];
    expect(filterPatentsByOrcid(noOrcid, ME)).toEqual([]);
  });
});

describe("filterAchievementsByOrcid (matches authors[].orcid)", () => {
  const items: ArtisticAchievement[] = [
    { title: "Mine", authors: [{ lastName: "K", orcid: ME }] },
    { title: "Theirs", authors: [{ lastName: "K", orcid: OTHER }] },
  ];

  it("keeps only achievements authored by the matching ORCID", () => {
    expect(filterAchievementsByOrcid(items, ME).map((a) => a.title)).toEqual([
      "Mine",
    ]);
  });
});
