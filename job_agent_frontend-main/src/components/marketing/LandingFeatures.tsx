import { FileText, Search, Target } from "lucide-react";

const STEPS = [
  {
    n: "01",
    icon: Search,
    title: "Search",
    body:
      "Forge pulls roles from 23 boards, aggregators, and ATS feeds. Duplicate listings are deduped; stale ones are filtered out.",
  },
  {
    n: "02",
    icon: Target,
    title: "Score",
    body:
      "Each role is matched against your profile's skills, target title, compensation range, and location preferences.",
  },
  {
    n: "03",
    icon: FileText,
    title: "Ship",
    body:
      "Generate role-specific resumes and cover letters in a single click. Apply, mark as shipped, and move on.",
  },
];

export function LandingFeatures() {
  return (
    <>
      <section id="how" className="border-t border-line bg-surface">
        <div className="mx-auto w-full max-w-[1320px] px-6 py-24 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <p className="text-eyebrow">How it works</p>
              <h2 className="mt-4 text-[34px] font-semibold leading-[1.05] tracking-tight lg:text-[44px]">
                From “I should look for a job” to a tailored application in one sitting.
              </h2>
              <p className="mt-5 max-w-md text-[14px] leading-relaxed text-ink-muted">
                Three deliberate steps. No dozens-of-settings maze. No dashboards you have to
                learn. Just the next best action.
              </p>
            </div>

            <ol className="grid gap-5">
              {STEPS.map((s) => (
                <li
                  key={s.n}
                  className="grid grid-cols-[64px_1fr] gap-5 rounded-xl border border-line bg-surface p-6"
                >
                  <span className="font-mono text-[28px] font-semibold leading-none text-ink-faint">
                    {s.n}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <s.icon className="h-4 w-4 text-brand" />
                      <h3 className="text-[16px] font-semibold">{s.title}</h3>
                    </div>
                    <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-ink-muted">
                      {s.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section id="features" className="bg-bg">
        <div className="mx-auto w-full max-w-[1320px] px-6 py-24 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-2">
            <Feature
              kicker="Search"
              title="Multi-source, deduped, never stale."
              body="Listings come from Greenhouse, Lever, Ashby, Remotive, ArbeitNow, public ATS feeds, and curated startup job boards. We re-check every 6 hours and prune dead posts."
            />
            <Feature
              kicker="Match"
              title="Scoring built around your actual profile."
              body="Not keyword density. Forge reads your resume, weighs your must-haves vs. nice-to-haves, and explains each score in plain language."
            />
            <Feature
              kicker="Generate"
              title="Documents written for the role, not for the template."
              body="The cover letter references what the company actually builds. The resume foregrounds the bullets that map to the requirements."
            />
            <Feature
              kicker="Track"
              title="A pipeline instead of a spreadsheet."
              body="New · Viewed · Tailored · Applied · Replied. Each job moves through with one click. No data entry required."
            />
          </div>
        </div>
      </section>
    </>
  );
}

function Feature({
  kicker,
  title,
  body,
}: {
  kicker: string;
  title: string;
  body: string;
}) {
  return (
    <div className="border-t border-line pt-6">
      <p className="text-eyebrow">{kicker}</p>
      <h3 className="mt-3 text-[24px] font-semibold leading-tight tracking-tight">{title}</h3>
      <p className="mt-3 max-w-md text-[14px] leading-relaxed text-ink-muted">{body}</p>
    </div>
  );
}