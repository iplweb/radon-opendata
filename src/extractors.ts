import type {
  ArtisticAchievement,
  Patent,
  Project,
  Scientist,
} from "./types.js";

/** Flat, render-ready shape of a scientist's CV. */
export interface CvData {
  level: string | null;
  degrees: Array<{
    name: string | null;
    year: string | null;
    institution: string | null;
    discipline: string | null;
  }>;
  titles: Array<{ name: string | null; year: string | null }>;
  education: Array<{
    title: string | null;
    year: string | null;
    institution: string | null;
    course: string | null;
  }>;
  employment: Array<{
    institution: string | null;
    since: string | null;
    basic: boolean;
    disciplines: string[];
  }>;
  sources: string | null;
}

export interface ProjectData {
  title: string | null;
  /** Programme / competition name, e.g. "MINIATURA", "LIDER". */
  competition: string | null;
  funds: number | null;
  startDate: string | null;
  endDate: string | null;
  financingInstitutions: string[];
  disciplines: string[];
}

export interface PatentData {
  title: string | null;
  type: string | null;
  publicationNumber: string | null;
  publicationDate: string | null;
  grantingInstitution: string | null;
}

export interface AchievementData {
  title: string | null;
  kind: string | null;
  year: string | null;
  awards: Array<{
    competition: string | null;
    year: string | null;
    institution: string | null;
  }>;
}

const nn = <T>(v: T | null | undefined): v is T => v != null;

export function extractScientistCv(s: Scientist): CvData {
  return {
    level: s.calculatedEduLevel ?? null,
    sources: s.dataSources ?? null,
    degrees: (s.academicDegrees ?? []).map((d) => ({
      name: d.academicDegreeName ?? null,
      year: d.grantingYear ?? null,
      institution: d.institutionName ?? d.grantingInstitutionName ?? null,
      discipline:
        d.disciplineName ?? d.degreeClassification?.[0]?.disciplineName ?? null,
    })),
    titles: (s.academicTitles ?? []).map((t) => ({
      name: t.academicTitleName ?? null,
      year: t.grantingYear ?? null,
    })),
    education: (s.professionalTitles ?? []).map((t) => ({
      title: t.professionalTitleName ?? null,
      year: t.graduationYear ?? null,
      institution: t.institutionName ?? null,
      course: t.courseName ?? null,
    })),
    employment: (s.employments ?? []).map((e) => ({
      institution: e.employingInstitutionName ?? null,
      since: e.startDate ?? null,
      basic: e.basicPlaceOfWork === "Tak",
      disciplines: [
        e.declaredDisciplines?.firstDisciplineName,
        e.declaredDisciplines?.secondDisciplineName,
      ].filter(nn),
    })),
  };
}

export function extractProject(p: Project): ProjectData {
  return {
    title: p.projectTitlePl ?? p.projectTitleEn ?? null,
    competition: p.projectClassification ?? p.financedCompetition ?? null,
    funds: p.totalFunds ?? p.receivedFunds ?? null,
    startDate: p.projectStartDate ?? null,
    endDate: p.projectEndDate ?? null,
    financingInstitutions: (p.financingInstitutions ?? [])
      .map((i) => i.name)
      .filter(nn),
    disciplines: (p.disciplines ?? []).map((d) => d.name).filter(nn),
  };
}

export function extractPatent(p: Patent): PatentData {
  const titles = (p.productTitles ?? []).filter(nn);
  const polish = titles.find((t) => t.code === "polski");
  const chosen = polish?.value ?? titles[0]?.value ?? null;
  return {
    title: chosen ?? p.protectionTitle ?? null,
    type: p.protectionType ?? null,
    publicationNumber: p.publicationNumber ?? null,
    publicationDate: p.publicationDate ?? null,
    grantingInstitution: p.grantingInstitutionName ?? null,
  };
}

export function extractArtisticAchievement(
  a: ArtisticAchievement,
): AchievementData {
  return {
    title: a.title ?? null,
    kind: a.achievementKind ?? null,
    year: a.implementationYear ?? a.firstPublicationYear ?? null,
    awards: (a.awards ?? []).map((w) => ({
      competition: w.competitionName ?? null,
      year: w.awardYear ?? null,
      institution: w.awardingInstitution ?? null,
    })),
  };
}
