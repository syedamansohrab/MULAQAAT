import { describe, expect, it } from "vitest";
import {
  areDomainsMutuallyVisible,
  computeExposureCap,
  generateTodaysThree,
  passesHardFilters,
  type CandidateForMatching,
  type MemberForMatching,
} from "@/domain/matching";

const NOW = new Date("2026-12-01T14:00:00Z");

function makeMember(overrides: Partial<MemberForMatching> = {}): MemberForMatching {
  return {
    id: "m1",
    age: 26,
    gender: "woman",
    interestedIn: ["man"],
    minAgePref: 24,
    maxAgePref: 31,
    city: "Bengaluru",
    intent: "serious_dating",
    timeline: "6-12 months",
    movedForWork: true,
    batchYear: 2022,
    interests: ["Coffee", "Books", "Hiking"],
    valuesVector: [1, 1, 0, -1, 1, 2, 0, 1],
    emailDomain: "acme.in",
    hiddenDomains: [],
    isPaused: false,
    isActive: true,
    lastActiveAt: NOW,
    ...overrides,
  };
}

function makeCandidate(
  id: string,
  overrides: Partial<CandidateForMatching> = {}
): CandidateForMatching {
  return {
    ...makeMember({
      id,
      gender: "man",
      interestedIn: ["woman"],
      emailDomain: "other.in",
    }),
    dailyExposureCount: 0,
    dailyExposureCap: 10,
    blockedOrHiddenPair: false,
    shownOrPassedLast30Days: false,
    ...overrides,
  };
}

describe("Matching engine: Today's Three (FR-C1..C6, FR-B5)", () => {
  it("enforces symmetric privacy shields in both directions", () => {
    const a = makeMember({ id: "a", emailDomain: "infosys.com", hiddenDomains: ["tcs.com"] });
    const b = makeCandidate("b", { emailDomain: "tcs.com", hiddenDomains: [] });
    expect(areDomainsMutuallyVisible(a, b)).toBe(false);
    expect(areDomainsMutuallyVisible(b, a)).toBe(false);
    expect(passesHardFilters(a, b)).toBe(false);
  });

  it("never pairs incompatible intents", () => {
    const a = makeMember({ intent: "long_term" });
    const b = makeCandidate("b", { intent: "friends_first" });
    expect(passesHardFilters(a, b)).toBe(false);
  });

  it("returns at most 3 explained picks with no repeats", () => {
    const member = makeMember();
    const pool = Array.from({ length: 15 }, (_, i) =>
      makeCandidate(`c${i}`, {
        valuesVector: [1, i % 3 === 0 ? -2 : 1, 0, -1, 1, 2, 0, 1],
      })
    );
    const picks = generateTodaysThree(member, pool, NOW);
    expect(picks.length).toBe(3);
    const ids = new Set(picks.map((p) => p.candidateId));
    expect(ids.size).toBe(3);
    for (const pick of picks) {
      expect(pick.reasons.length).toBeGreaterThanOrEqual(1);
      expect(pick.reasons.length).toBeLessThanOrEqual(3);
    }
  });

  it("simulates 2,000 members (26% women) over 14 days respecting caps and 30-day no-repeat", () => {
    const members: MemberForMatching[] = [];
    for (let i = 0; i < 2000; i++) {
      const isWoman = i < 520; // 26% women
      members.push(
        makeMember({
          id: `u${i}`,
          gender: isWoman ? "woman" : "man",
          interestedIn: isWoman ? ["man"] : ["woman"],
          emailDomain: `corp${i % 20}.in`,
          valuesVector: Array.from({ length: 8 }, (_, k) => ((i + k) % 5) - 2),
        })
      );
    }

    const womenCount = 520;
    const menCount = 1480;
    const capForMen = computeExposureCap(womenCount, menCount);
    const capForWomen = computeExposureCap(menCount, womenCount);

    const seenPairs = new Set<string>();
    let totalIntros = 0;

    // Sample 100 seekers per day across 14 days to keep unit test fast (<200ms) while validating invariants
    for (let day = 0; day < 14; day++) {
      const exposureToday = new Map<string, number>();
      const dayNow = new Date(NOW.getTime() + day * 24 * 60 * 60 * 1000);

      for (let s = 0; s < 100; s++) {
        const seeker = members[(day * 100 + s) % members.length];
        const seekerIsWoman = seeker.gender === "woman";
        const cap = seekerIsWoman ? capForMen : capForWomen;

        const pool: CandidateForMatching[] = members
          .filter((c) => c.gender !== seeker.gender)
          .slice(0, 60)
          .map((c) => ({
            ...c,
            dailyExposureCount: exposureToday.get(c.id) ?? 0,
            dailyExposureCap: cap,
            blockedOrHiddenPair: false,
            shownOrPassedLast30Days: seenPairs.has(`${seeker.id}:${c.id}`),
          }));

        const picks = generateTodaysThree(seeker, pool, dayNow);
        expect(picks.length).toBeLessThanOrEqual(3);

        for (const p of picks) {
          const pairKey = `${seeker.id}:${p.candidateId}`;
          expect(seenPairs.has(pairKey)).toBe(false);
          seenPairs.add(pairKey);
          const prev = exposureToday.get(p.candidateId) ?? 0;
          expect(prev + 1).toBeLessThanOrEqual(cap);
          exposureToday.set(p.candidateId, prev + 1);
          totalIntros++;
        }
      }
    }

    expect(totalIntros).toBeGreaterThan(0);
  });
});
