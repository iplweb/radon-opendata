import { describe, expect, it } from "vitest";
import { normalizeOrcid, orcidMatches } from "../src/orcid.js";

describe("normalizeOrcid", () => {
  it("strips dashes and returns 16 chars", () => {
    expect(normalizeOrcid("0000-0002-0153-4624")).toBe("0000000201534624");
  });

  it("strips the orcid.org URL prefix (http and https)", () => {
    expect(normalizeOrcid("https://orcid.org/0000-0002-0153-4624")).toBe(
      "0000000201534624",
    );
    expect(normalizeOrcid("http://orcid.org/0000-0002-0153-4624")).toBe(
      "0000000201534624",
    );
  });

  it("trims surrounding whitespace", () => {
    expect(normalizeOrcid("  0000-0002-0153-4624  ")).toBe("0000000201534624");
  });

  it("preserves a trailing X checksum, upper-cased", () => {
    expect(normalizeOrcid("0000-0002-1825-009x")).toBe("000000021825009X");
  });

  it("returns null for empty / nullish input", () => {
    expect(normalizeOrcid("")).toBeNull();
    expect(normalizeOrcid(null)).toBeNull();
    expect(normalizeOrcid(undefined)).toBeNull();
  });

  it("returns null for a wrong-length or malformed value", () => {
    expect(normalizeOrcid("1234")).toBeNull();
    expect(normalizeOrcid("0000-0002-0153-462Z")).toBeNull();
  });
});

describe("orcidMatches", () => {
  it("matches identical ORCIDs across formats", () => {
    expect(
      orcidMatches(
        "0000-0002-0153-4624",
        "https://orcid.org/0000-0002-0153-4624",
      ),
    ).toBe(true);
  });

  it("does not match two different people", () => {
    expect(orcidMatches("0000-0002-0153-4624", "0000-0002-4977-3923")).toBe(
      false,
    );
  });

  it("is false when either side is missing or invalid", () => {
    expect(orcidMatches(null, "0000-0002-0153-4624")).toBe(false);
    expect(orcidMatches("0000-0002-0153-4624", "")).toBe(false);
    expect(orcidMatches("garbage", "0000-0002-0153-4624")).toBe(false);
  });
});
