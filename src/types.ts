/**
 * Type declarations for the subset of the RAD-on OpenData API this client uses.
 *
 * These describe only the fields the client reads — the real API returns more.
 * All shapes were verified against the live API on 2026-07-07.
 * Base URL: https://radon.nauka.gov.pl/opendata
 */

/** Generic envelope returned by every RAD-on OpenData endpoint. */
export interface RadonResponse<T> {
  results: T[];
  pagination?: { maxCount?: number; token?: string | null };
  version?: string;
}

/** A person as embedded in various records (manager, author, inventor). */
export interface PersonalData {
  id?: string;
  orcid?: string | null;
  firstName?: string | null;
  middleName?: string | null;
  lastName?: string | null;
  lastNamePrefix?: string | null;
}

export interface AcademicDegree {
  academicDegreeName?: string | null;
  academicDegreeKind?: string | null;
  grantingYear?: string | null;
  /** `scientist` service field. */
  institutionName?: string | null;
  /** `employees` service field (kept for compatibility). */
  grantingInstitutionName?: string | null;
  /** `scientist` service field. */
  disciplineName?: string | null;
  fieldName?: string | null;
  /** `employees` service nested shape (kept for compatibility). */
  degreeClassification?: Array<{
    fieldName?: string | null;
    disciplineName?: string | null;
  }> | null;
}

export interface AcademicTitle {
  academicTitleName?: string | null;
  grantingYear?: string | null;
}

export interface ProfessionalTitle {
  professionalTitleName?: string | null;
  graduationYear?: string | null;
  institutionName?: string | null;
  courseName?: string | null;
}

export interface Employment {
  employingInstitutionName?: string | null;
  startDate?: string | null;
  basicPlaceOfWork?: string | null;
  declaredDisciplines?: {
    firstDisciplineName?: string | null;
    secondDisciplineName?: string | null;
  } | null;
}

/** Record from `POST /scientist/search` (integrated data). */
export interface Scientist {
  personalData?: PersonalData;
  academicDegrees?: AcademicDegree[] | null;
  academicTitles?: AcademicTitle[] | null;
  professionalTitles?: ProfessionalTitle[] | null;
  employments?: Employment[] | null;
  calculatedEduLevel?: string | null;
  dataSources?: string | null;
}

/** Manager embedded in a project record. Note the upper-case `ORCID`. */
export interface ProjectManager {
  firstName?: string | null;
  middleName?: string | null;
  lastName?: string | null;
  ORCID?: string | null;
  kindManager?: string | null;
  institutionName?: string | null;
  startDate?: string | null;
  endDate?: string | null;
}

/** Record from `GET /polon/projects`. */
export interface Project {
  projectUuid?: string;
  projectTitlePl?: string | null;
  projectTitleEn?: string | null;
  acronym?: string | null;
  totalFunds?: number | null;
  receivedFunds?: number | null;
  projectStartDate?: string | null;
  projectEndDate?: string | null;
  projectClassification?: string | null;
  financedCompetition?: string | null;
  financingInstitutions?: Array<{ name?: string | null }> | null;
  disciplines?: Array<{ name?: string | null }> | null;
  projectManagers?: ProjectManager[] | null;
  dataSource?: string | null;
}

/** A multilingual title as returned by POL-on (`{code: "polski", value}`). */
export interface LocalizedText {
  code?: string | null;
  value?: string | null;
}

/** A person inside a patent's `inventors[].persons[]`. Note `relatedOrcid`. */
export interface PatentPerson {
  firstName?: string | null;
  middleName?: string | null;
  lastName?: string | null;
  relatedOrcid?: string | null;
}

export interface Inventor {
  relatedInstitutionName?: string | null;
  persons?: PatentPerson[] | null;
}

/** Record from `GET /polon/products` (patents / protection rights). */
export interface Patent {
  protectionUuid?: string;
  productTitles?: LocalizedText[] | null;
  protectionTitle?: string | null;
  protectionType?: string | null;
  publicationNumber?: string | null;
  publicationDate?: string | null;
  grantingInstitutionName?: string | null;
  productDescription?: string | null;
  inventors?: Inventor[] | null;
  dataSource?: string | null;
}

/** An author inside an artistic achievement. Note lower-case `orcid`. */
export interface AchievementAuthor {
  firstName?: string | null;
  middleName?: string | null;
  lastName?: string | null;
  orcid?: string | null;
}

export interface AchievementAward {
  competitionName?: string | null;
  awardYear?: string | null;
  awardingInstitution?: string | null;
}

/** Record from `GET /polon/artisticAchievements`. */
export interface ArtisticAchievement {
  artisticAchievementUuid?: string;
  title?: string | null;
  discipline?: string | null;
  achievementKind?: string | null;
  achievementType?: string | null;
  implementationYear?: string | null;
  firstPublicationYear?: string | null;
  publisherName?: string | null;
  awards?: AchievementAward[] | null;
  authors?: AchievementAuthor[] | null;
  dataSource?: string | null;
}

/** Query for name-based lookups. */
export interface NameQuery {
  firstName?: string;
  lastName?: string;
  resultNumbers?: number;
}
