"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, Sparkles } from "lucide-react";
import { COPY } from "@/copy/en";
import { AVATAR_PRESETS, generateAvatarDataUri } from "@/domain/avatars";
import { Avatar, Button, Card } from "@/components/ui/primitives";

const VALUES_QUESTIONS = [
  "I prefer slow, quiet weekends over packed social calendars.",
  "Career growth is a top priority for me over the next 2 years.",
  "I like talking through disagreements right away rather than letting them sit.",
  "I want my family to be closely involved when things get serious.",
  "I enjoy trying new cities or neighbourhoods rather than staying rooted in one place.",
  "I value financial planning and saving over spontaneous spending.",
  "Shared humour matters more to me than identical hobbies.",
  "I prefer meeting in person within 1–2 weeks of a good chat.",
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [hiddenDomainInput, setHiddenDomainInput] = useState("");
  const [hiddenDomains, setHiddenDomains] = useState<string[]>([]);

  const [firstName, setFirstName] = useState("");
  const [age, setAge] = useState(26);
  const [gender, setGender] = useState<"woman" | "man" | "non_binary" | "self_describe">("woman");
  const [interestedIn, setInterestedIn] = useState<string[]>(["man"]);
  const [city, setCity] = useState("Bengaluru");
  const [roleTitle, setRoleTitle] = useState("Software Engineer");
  const [intent, setIntent] = useState<"long_term" | "serious_dating" | "getting_to_know" | "friends_first">("serious_dating");
  const [promptAnswer, setPromptAnswer] = useState("");
  const [avatarSeed, setAvatarSeed] = useState<string>(AVATAR_PRESETS[0]);
  const [valuesVector, setValuesVector] = useState<number[]>([1, 1, 0, 0, 1, 1, 1, 1]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function addDomain() {
    const clean = hiddenDomainInput.trim().toLowerCase().replace(/^@/, "");
    if (clean && !hiddenDomains.includes(clean)) {
      setHiddenDomains([...hiddenDomains, clean]);
    }
    setHiddenDomainInput("");
  }

  async function handleFinish() {
    setSaving(true);
    setError(null);
    try {
      await fetch("/api/me/privacy", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hiddenDomains }),
      });

      const res = await fetch("/api/me/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName || "Member",
          age,
          gender,
          interestedIn: interestedIn.length > 0 ? interestedIn : ["man", "woman"],
          minAgePref: Math.max(18, age - 4),
          maxAgePref: age + 6,
          city,
          roleTitle,
          intent,
          timeline: "6-12 months",
          movedForWork: true,
          batchYear: 2022,
          prompts: [
            {
              prompt: "A Sunday well spent looks like",
              answer:
                promptAnswer.trim().length >= 5
                  ? promptAnswer.trim()
                  : "Slow filter coffee, a good book, and an unhurried evening walk.",
            },
          ],
          interests: ["Coffee", "Books", "Walks"],
          valuesVector,
          avatarSeed,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not save profile");
        return;
      }
      router.push("/today");
    } catch {
      setError("Network error saving profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-10 space-y-6">
      <div className="flex items-center justify-between text-xs text-ink-muted">
        <span>Step {step} of 3</span>
        <span>Onboarding (~2 min)</span>
      </div>

      {error && (
        <div className="rounded-xl bg-danger/10 p-3 text-sm text-danger">{error}</div>
      )}

      {step === 1 && (
        <Card className="space-y-4">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <Shield className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-2xl text-ink">{COPY.onboarding.shieldTitle}</h1>
          <p className="text-sm text-ink-muted">{COPY.onboarding.shieldSubtitle}</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={hiddenDomainInput}
              onChange={(e) => setHiddenDomainInput(e.target.value)}
              placeholder="e.g. infosys.com or iitb.ac.in"
              className="flex-1 rounded-xl border border-border bg-canvas px-3.5 py-2.5 min-h-[44px] text-sm"
            />
            <Button type="button" variant="secondary" onClick={addDomain}>
              Add
            </Button>
          </div>
          {hiddenDomains.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {hiddenDomains.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setHiddenDomains(hiddenDomains.filter((x) => x !== d))}
                  className="rounded-full bg-surface-muted px-3 py-1 text-xs text-ink"
                >
                  {d} ×
                </button>
              ))}
            </div>
          )}
          <Button onClick={() => setStep(2)} className="w-full">
            Continue to profile
          </Button>
        </Card>
      )}

      {step === 2 && (
        <Card className="space-y-4">
          <h1 className="font-serif text-2xl text-ink">About you (first name only)</h1>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink-muted">First name</label>
              <input
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Ananya"
                className="mt-1 w-full rounded-xl border border-border bg-canvas px-3 py-2.5 min-h-[44px] text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink-muted">Age</label>
              <input
                type="number"
                min={18}
                max={99}
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-border bg-canvas px-3 py-2.5 min-h-[44px] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink-muted">I identify as</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as typeof gender)}
                className="mt-1 w-full rounded-xl border border-border bg-canvas px-3 py-2.5 min-h-[44px] text-sm"
              >
                <option value="woman">Woman</option>
                <option value="man">Man</option>
                <option value="non_binary">Non-binary</option>
                <option value="self_describe">Prefer to self-describe</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-ink-muted">Interested in</label>
              <select
                value={interestedIn[0]}
                onChange={(e) => setInterestedIn([e.target.value])}
                className="mt-1 w-full rounded-xl border border-border bg-canvas px-3 py-2.5 min-h-[44px] text-sm"
              >
                <option value="man">Men</option>
                <option value="woman">Women</option>
                <option value="non_binary">Non-binary</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink-muted">City</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-canvas px-3 py-2.5 min-h-[44px] text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink-muted">Role</label>
              <input
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-canvas px-3 py-2.5 min-h-[44px] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-ink-muted">Intent (enforced in matching)</label>
            <select
              value={intent}
              onChange={(e) => setIntent(e.target.value as typeof intent)}
              className="mt-1 w-full rounded-xl border border-border bg-canvas px-3 py-2.5 min-h-[44px] text-sm"
            >
              <option value="long_term">Long-term partnership</option>
              <option value="serious_dating">Serious dating</option>
              <option value="getting_to_know">Getting to know people</option>
              <option value="friends_first">Friends first</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-ink-muted">
              Prompt: A Sunday well spent looks like
            </label>
            <textarea
              rows={2}
              value={promptAnswer}
              onChange={(e) => setPromptAnswer(e.target.value)}
              placeholder={COPY.onboarding.promptHint}
              className="mt-1 w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-ink-muted">Choose an illustrated avatar</label>
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
              {AVATAR_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAvatarSeed(preset)}
                  className={`rounded-2xl p-1 border-2 ${
                    avatarSeed === preset ? "border-accent" : "border-transparent"
                  }`}
                >
                  <Avatar
                    src={generateAvatarDataUri(preset)}
                    alt={preset}
                    size={48}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button
              onClick={() => {
                if (firstName.trim().length < 2) {
                  setError("Please enter your first name (at least 2 characters).");
                  return;
                }
                setError(null);
                setStep(3);
              }}
              className="flex-1"
            >
              Continue to values cards
            </Button>
          </div>
        </Card>
      )}

      {step === 3 && (
        <Card className="space-y-4">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <Sparkles className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-2xl text-ink">8 quick values cards</h1>
          <p className="text-xs text-ink-muted">
            Used only to explain &quot;why you two&quot; — raw answers are never shown on your card.
          </p>
          <div className="space-y-3">
            {VALUES_QUESTIONS.map((q, idx) => (
              <div key={q} className="rounded-xl border border-border p-3 space-y-2">
                <p className="text-xs font-medium text-ink">{q}</p>
                <div className="flex gap-2 text-xs">
                  {[
                    { label: "Disagree", val: -1 },
                    { label: "Neutral", val: 0 },
                    { label: "Agree", val: 1 },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => {
                        const copy = [...valuesVector];
                        copy[idx] = opt.val;
                        setValuesVector(copy);
                      }}
                      className={`flex-1 rounded-lg py-1.5 min-h-[36px] border ${
                        valuesVector[idx] === opt.val
                          ? "bg-accent text-accent-fg border-accent"
                          : "bg-canvas text-ink-muted border-border"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setStep(2)}>
              Back
            </Button>
            <Button onClick={handleFinish} disabled={saving} className="flex-1">
              {saving ? "Saving..." : "See Today's Three"}
            </Button>
          </div>
        </Card>
      )}
    </main>
  );
}
