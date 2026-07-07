import { describe, expect, it } from "vitest";
import {
  extractArtisticAchievement,
  extractPatent,
  extractProject,
  extractScientistCv,
} from "../src/extractors.js";
import type {
  ArtisticAchievement,
  Patent,
  Project,
  Scientist,
} from "../src/types.js";

describe("extractScientistCv", () => {
  it("flattens degrees, titles, employment and level", () => {
    const s: Scientist = {
      calculatedEduLevel: "dr hab. inż.",
      academicDegrees: [
        {
          academicDegreeName: "Doktor",
          grantingYear: "2016",
          grantingInstitutionName: "UP Poznań",
        },
      ],
      academicTitles: [{ academicTitleName: "Profesor", grantingYear: "2030" }],
      employments: [
        { employingInstitutionName: "UP Poznań", startDate: "2016-01-01" },
      ],
    };
    const cv = extractScientistCv(s);
    expect(cv.level).toBe("dr hab. inż.");
    expect(cv.degrees[0]).toMatchObject({
      name: "Doktor",
      year: "2016",
      institution: "UP Poznań",
    });
    expect(cv.titles[0]).toMatchObject({ name: "Profesor", year: "2030" });
    expect(cv.employment[0]?.institution).toBe("UP Poznań");
  });

  it("survives missing / null arrays", () => {
    const cv = extractScientistCv({});
    expect(cv.degrees).toEqual([]);
    expect(cv.employment).toEqual([]);
  });
});

describe("extractProject", () => {
  it("maps title, funds, dates and competition", () => {
    const p: Project = {
      projectTitlePl: "Badanie soku",
      financedCompetition: "MINIATURA",
      totalFunds: 47861,
      projectStartDate: "2019-11-07",
      projectEndDate: "2020-11-06",
    };
    expect(extractProject(p)).toMatchObject({
      title: "Badanie soku",
      competition: "MINIATURA",
      funds: 47861,
      startDate: "2019-11-07",
      endDate: "2020-11-06",
    });
  });

  it("falls back to the English title when Polish is missing", () => {
    expect(extractProject({ projectTitleEn: "Study" }).title).toBe("Study");
  });
});

describe("extractPatent", () => {
  it("joins productTitles and maps protection metadata", () => {
    const p: Patent = {
      productTitles: ["Baton", "wersja II"],
      protectionType: "Wynalazek",
      publicationNumber: "PL12345",
      publicationDate: "2021-05-01",
      grantingInstitutionName: "UPRP",
    };
    expect(extractPatent(p)).toMatchObject({
      title: "Baton; wersja II",
      type: "Wynalazek",
      publicationNumber: "PL12345",
    });
  });
});

describe("extractArtisticAchievement", () => {
  it("maps title, kind, year and awards", () => {
    const a: ArtisticAchievement = {
      title: "Koncert",
      achievementKind: "Muzyka",
      implementationYear: "2022",
      awards: [{ competitionName: "Grand Prix", awardYear: "2022" }],
    };
    const out = extractArtisticAchievement(a);
    expect(out).toMatchObject({ title: "Koncert", kind: "Muzyka", year: "2022" });
    expect(out.awards[0]).toMatchObject({ competition: "Grand Prix", year: "2022" });
  });
});
