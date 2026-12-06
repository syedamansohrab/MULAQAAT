/**
 * Explainable "Today's Three" matching engine (FR-C1..C6).
 * Pure domain logic — no DB or Next.js imports.
 */

export type IntentType =
  | "long_term"
  | "serious_dating"
  | "getting_to_know"
  | "friends_first";

export type GenderOption = "woman" | "man" | "non_binary" | "self_describe";

export interface MemberForMatching {
  id: string;
  age: number;
  gender: GenderOption;
  interestedIn: GenderOption[];
  minAgePref: number;
  maxAgePref: number;
  city: string;
  intent: IntentType;
  timeline: string;
  movedForWork: boolean;
  batchYear: number | null;
  interests: string[];
  valuesVector: number[]; // length 8, values in [-2..2]
  emailDomain: string;
  hiddenDomains: string[];
  isPaused: boolean;
  isActive: boolean;
  lastActiveAt: Date;
}

export interface CandidateForMatching extends MemberForMatching {
  dailyExposureCount: number;
  dailyExposureCap: number;
  blockedOrHiddenPair: boolean;
  shownOrPassedLast30Days: boolean;
}

export interface MatchPick {
  candidateId: string;
  score: number;
  isStretch: boolean;
  reasons: string[];
}

const INTENT_COMPATIBILITY: Record<IntentType, Record<IntentType, number>> = {
  long_term: {
    long_term: 1.0,
    serious_dating: 0.7,
    getting_to_know: 0,
    friends_first: 0,
  },
  serious_dating: {
    long_term: 0.7,
    serious_dating: 1.0,
    getting_to_know: 0.6,
    friends_first: 0,
  },
  getting_to_know: {
    long_term: 0,
    serious_dating: 0.6,
    getting_to_know: 1.0,
    friends_first: 0.7,
  },
  friends_first: {
    long_term: 0,
    serious_dating: 0,
    getting_to_know: 0.7,
    friends_first: 1.0,
  },
};

export function computeExposureCap(seekers: number, candidates: number): number {
  if (candidates <= 0) return 3;
  return Math.max(3, Math.ceil(1.5 * 3 * (seekers / candidates)));
}

export function areDomainsMutuallyVisible(
  a: Pick<MemberForMatching, "emailDomain" | "hiddenDomains">,
  b: Pick<MemberForMatching, "emailDomain" | "hiddenDomains">
): boolean {
  const aDomain = a.emailDomain.toLowerCase();
  const bDomain = b.emailDomain.toLowerCase();
  const aHidesB = a.hiddenDomains.some((d) => d.toLowerCase() === bDomain);
  const bHidesA = b.hiddenDomains.some((d) => d.toLowerCase() === aDomain);
  return !aHidesB && !bHidesA;
}

export function passesHardFilters(
  member: MemberForMatching,
  candidate: CandidateForMatching
): boolean {
  if (member.id === candidate.id) return false;
  if (member.isPaused || !member.isActive) return false;
  if (candidate.isPaused || !candidate.isActive) return false;
  if (candidate.blockedOrHiddenPair) return false;
  if (candidate.shownOrPassedLast30Days) return false;
  if (candidate.dailyExposureCount >= candidate.dailyExposureCap) return false;

  // Mutual gender preference
  if (!member.interestedIn.includes(candidate.gender)) return false;
  if (!candidate.interestedIn.includes(member.gender)) return false;

  // Mutual age preference
  if (candidate.age < member.minAgePref || candidate.age > member.maxAgePref) return false;
  if (member.age < candidate.minAgePref || member.age > candidate.maxAgePref) return false;

  // Intent compatibility
  if (INTENT_COMPATIBILITY[member.intent][candidate.intent] <= 0) return false;

  // Symmetric privacy shields
  if (!areDomainsMutuallyVisible(member, candidate)) return false;

  return true;
}

export function computeValuesSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0.5;
  let diffSum = 0;
  for (let i = 0; i < len; i++) {
    diffSum += Math.abs(a[i] - b[i]);
  }
  const maxDiff = len * 4; // each element is in [-2, 2]
  return Math.max(0, 1 - diffSum / maxDiff);
}

function computeContextBond(a: MemberForMatching, b: MemberForMatching): number {
  let pts = 0;
  if (a.city.toLowerCase() === b.city.toLowerCase()) pts += 0.4;
  if (a.movedForWork && b.movedForWork) pts += 0.25;
  if (a.batchYear && b.batchYear && Math.abs(a.batchYear - b.batchYear) <= 2) pts += 0.15;
  const sharedInterests = a.interests.filter((i) =>
    b.interests.some((bi) => bi.toLowerCase() === i.toLowerCase())
  );
  if (sharedInterests.length > 0) pts += Math.min(0.2, sharedInterests.length * 0.1);
  return Math.min(1, pts);
}

function computeRecency(lastActiveAt: Date, now: Date): number {
  const days = (now.getTime() - lastActiveAt.getTime()) / (24 * 60 * 60 * 1000);
  if (days <= 7) return 1.0;
  if (days <= 14) return 0.6;
  return 0.2;
}

export function scoreCandidate(
  member: MemberForMatching,
  candidate: MemberForMatching,
  now: Date
): number {
  const valuesSim = computeValuesSimilarity(member.valuesVector, candidate.valuesVector);
  const intentFit = INTENT_COMPATIBILITY[member.intent][candidate.intent];
  const contextBond = computeContextBond(member, candidate);
  const proximity = member.city.toLowerCase() === candidate.city.toLowerCase() ? 1.0 : 0.4;
  const recency = computeRecency(candidate.lastActiveAt, now);

  return Number(
    (
      0.45 * valuesSim +
      0.20 * intentFit +
      0.15 * contextBond +
      0.10 * proximity +
      0.10 * recency
    ).toFixed(4)
  );
}

export function buildWhyYouTwo(
  member: MemberForMatching,
  candidate: MemberForMatching
): string[] {
  const reasons: string[] = [];

  if (member.intent === candidate.intent) {
    const intentLabel: Record<IntentType, string> = {
      long_term: "looking for something long-term",
      serious_dating: "dating seriously",
      getting_to_know: "getting to know people intentionally",
      friends_first: "starting as friends first",
    };
    reasons.push(`You're both ${intentLabel[member.intent]}.`);
  } else {
    reasons.push("Your dating timelines and intentions align well.");
  }

  const valuesSim = computeValuesSimilarity(member.valuesVector, candidate.valuesVector);
  if (valuesSim >= 0.72) {
    reasons.push("Strong overlap on how you approach work, weekends, and relationships.");
  }

  const sameCity = member.city.toLowerCase() === candidate.city.toLowerCase();
  if (member.movedForWork && candidate.movedForWork && sameCity) {
    reasons.push(`You both moved to ${candidate.city} for work.`);
  } else if (sameCity) {
    reasons.push(`You're both based in ${candidate.city}.`);
  } else if (member.movedForWork && candidate.movedForWork) {
    reasons.push("You both moved cities for work.");
  }

  const sharedInterests = member.interests.filter((i) =>
    candidate.interests.some((bi) => bi.toLowerCase() === i.toLowerCase())
  );
  if (sharedInterests.length > 0 && reasons.length < 3) {
    reasons.push(`Shared interest in ${sharedInterests.slice(0, 2).join(" & ")}.`);
  }

  return reasons.slice(0, 3);
}

/**
 * Generates up to 3 explainable, diverse daily introductions (FR-C1..C6).
 */
export function generateTodaysThree(
  member: MemberForMatching,
  pool: CandidateForMatching[],
  now: Date
): MatchPick[] {
  const eligible = pool.filter((c) => passesHardFilters(member, c)).slice(0, 300);
  if (eligible.length === 0) return [];

  const scored = eligible
    .map((candidate) => ({
      candidate,
      score: scoreCandidate(member, candidate, now),
    }))
    .sort((a, b) => b.score - a.score);

  const selected: Array<{ candidate: CandidateForMatching; score: number; isStretch: boolean }> = [];
  const lambda = 0.7;

  // Pick first 2 via MMR diversity re-ranking
  const targetMmrCount = Math.min(2, scored.length);
  while (selected.length < targetMmrCount) {
    let bestIdx = -1;
    let bestMmr = -Infinity;

    for (let i = 0; i < scored.length; i++) {
      const item = scored[i];
      if (selected.some((s) => s.candidate.id === item.candidate.id)) continue;

      let maxSimToSelected = 0;
      for (const s of selected) {
        const sim = computeValuesSimilarity(
          item.candidate.valuesVector,
          s.candidate.valuesVector
        );
        if (sim > maxSimToSelected) maxSimToSelected = sim;
      }

      const mmr =
        selected.length === 0
          ? item.score
          : lambda * item.score - (1 - lambda) * maxSimToSelected;

      if (mmr > bestMmr) {
        bestMmr = mmr;
        bestIdx = i;
      }
    }

    if (bestIdx === -1) break;
    selected.push({ ...scored[bestIdx], isStretch: false });
  }

  // 3rd pick: exploration ("stretch") from rank 10..30 if available, else next best
  if (scored.length > selected.length) {
    const remaining = scored.filter(
      (item) => !selected.some((s) => s.candidate.id === item.candidate.id)
    );
    if (remaining.length >= 10) {
      const stretchPool = remaining.slice(8, Math.min(28, remaining.length));
      const stretch = stretchPool[0];
      selected.push({ ...stretch, isStretch: true });
    } else if (remaining.length > 0) {
      selected.push({ ...remaining[0], isStretch: false });
    }
  }

  return selected.map((item) => ({
    candidateId: item.candidate.id,
    score: item.score,
    isStretch: item.isStretch,
    reasons: buildWhyYouTwo(member, item.candidate),
  }));
}
