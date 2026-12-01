import { describe, expect, it } from "vitest";
import { calculateAge, isAdult, parseDob } from "@/domain/age";

describe("18+ age gate (FR-A2)", () => {
  const now = new Date(Date.UTC(2026, 11, 1)); // 2026-12-01

  it("rejects someone who is 17 years, 11 months, and 364 days old (birthday tomorrow)", () => {
    const dob = parseDob("2008-12-02");
    expect(dob).not.toBeNull();
    expect(calculateAge(dob!, now)).toBe(17);
    expect(isAdult(dob!, now)).toBe(false);
  });

  it("accepts someone on their exact 18th birthday", () => {
    const dob = parseDob("2008-12-01");
    expect(dob).not.toBeNull();
    expect(calculateAge(dob!, now)).toBe(18);
    expect(isAdult(dob!, now)).toBe(true);
  });

  it("rejects invalid calendar dates", () => {
    expect(parseDob("2000-02-30")).toBeNull();
    expect(parseDob("not-a-date")).toBeNull();
    expect(parseDob("2000-13-01")).toBeNull();
  });
});
