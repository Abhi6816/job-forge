import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  useProfile,
  useSaveProfile,
  useUploadResume,
  type Profile,
} from "@/features/api/profile";
import { recordActivity } from "@/features/activity/log";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { TagInput } from "./TagInput";
import { ResumeDropzone } from "./ResumeDropzone";
import { timeAgo } from "@/lib/format";

export function ProfileForm() {
  const navigate = useNavigate();
  const profile = useProfile();
  const save = useSaveProfile();
  const upload = useUploadResume();

  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [experience, setExperience] = useState("");
  const [keywords, setKeywords] = useState<string[]>([]);
  const [location, setLocation] = useState("");
  const [remote, setRemote] = useState(true);
  const [salary, setSalary] = useState<[number, number]>([140, 220]);
  const [file, setFile] = useState<File | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  // Hydrate form from server data exactly once
  if (!hydrated && profile.data) {
    setName(profile.data.name ?? "");
    setRole(profile.data.role ?? "");
    setSkills((profile.data.skills ?? "").split(",").map((s) => s.trim()).filter(Boolean));
    setExperience(profile.data.experience ?? "");
    setKeywords(
      (profile.data.job_keywords ?? "").split(",").map((s) => s.trim()).filter(Boolean),
    );
    setLocation(profile.data.location ?? "");
    setRemote(profile.data.remote ?? true);
    setHydrated(true);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload: Profile = {
      name,
      role,
      skills: skills.join(", "),
      experience,
      job_keywords: keywords.join(", "),
      location,
      remote,
    };
    try {
      await save.mutateAsync(payload);
      if (file) {
        await upload.mutateAsync(file);
        recordActivity({ kind: "resume_uploaded", label: "Uploaded resume" });
      }
      recordActivity({ kind: "profile_saved", label: "Saved profile" });
      setSavedAt(Date.now());
      toast.success("Profile saved");
      navigate("/dashboard");
    } catch {
      toast.error("Couldn't save profile");
    }
  }

  const charCount = experience.length;
  const charWarn = charCount > 1200;

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <section className="space-y-6 rounded-xl border border-line bg-surface p-6">
        <header>
          <p className="text-eyebrow">Profile</p>
          <h2 className="mt-1.5 text-[20px] font-semibold">Tell Forge about you</h2>
          <p className="mt-1 text-[12px] text-ink-muted">
            The better Forge knows you, the better it scores roles and drafts documents.
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="role">Target role</Label>
            <Input
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Senior Software Engineer"
              className="h-10"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Skills</Label>
          <TagInput
            value={skills}
            onChange={setSkills}
            placeholder="React, Python, Distributed systems…"
            max={20}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between">
            <Label htmlFor="experience">Experience summary</Label>
            <span
              className={
                "font-mono text-[10px] " +
                (charWarn ? "text-warn" : "text-ink-subtle")
              }
            >
              {charCount} / 1500
            </span>
          </div>
          <Textarea
            id="experience"
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            placeholder="What you've built, what you're good at, what you want next."
            className="min-h-32"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Job keywords</Label>
          <TagInput
            value={keywords}
            onChange={setKeywords}
            placeholder="AI, startup, remote-friendly, Series B…"
            max={15}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="San Francisco, CA"
              className="h-10"
            />
          </div>
          <div className="flex flex-col gap-2 rounded-md border border-line bg-surface p-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="remote" className="cursor-pointer">
                Open to remote
              </Label>
              <Switch id="remote" checked={remote} onCheckedChange={setRemote} />
            </div>
            <p className="text-[11px] text-ink-subtle">
              Include remote-friendly roles in your matches.
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <Label>Salary range (USD, k)</Label>
            <span className="font-mono text-[12px] tabular-nums">
              ${salary[0]}k – ${salary[1]}k
            </span>
          </div>
          <Slider
            min={60}
            max={400}
            step={5}
            value={salary}
            onValueChange={(v) => setSalary([v[0], v[1]] as [number, number])}
            className="py-2"
          />
        </div>

        <div className="space-y-2">
          <Label>Resume file</Label>
          <ResumeDropzone file={file} onChange={setFile} />
        </div>

        <div className="flex items-center justify-between border-t border-line pt-5">
          <p className="text-[12px] text-ink-subtle">
            {savedAt ? (
              <>
                <Check className="mr-1 inline h-3.5 w-3.5 text-success" />
                Saved {timeAgo(savedAt)}
              </>
            ) : (
              "Changes save when you click Save profile."
            )}
          </p>
          <Button
            type="submit"
            disabled={save.isPending || upload.isPending}
            className="h-10 rounded-md bg-primary-bg px-5 text-[13px] font-medium text-primary-fg hover:opacity-90"
          >
            {save.isPending || upload.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Save profile"
            )}
          </Button>
        </div>
      </section>

      {/* Live preview */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-xl border border-line bg-surface p-5">
          <p className="text-eyebrow">Live preview</p>
          <h3 className="mt-1.5 text-[15px] font-semibold">What Forge sees</h3>
          <p className="mt-1 text-[12px] text-ink-muted">
            This is the snapshot Forge uses to score and draft.
          </p>

          <div className="mt-5 space-y-5">
            <PreviewRow label="Name" value={name || "—"} />
            <PreviewRow label="Target" value={role || "—"} />
            <PreviewRow label="Location" value={`${location || "—"}${remote ? " · Remote OK" : ""}`} />
            <PreviewRow label="Comp" value={`$${salary[0]}k–$${salary[1]}k`} />

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                Skills
              </p>
              {skills.length === 0 ? (
                <p className="mt-1 text-[12px] text-ink-subtle">No skills yet.</p>
              ) : (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {skills.slice(0, 12).map((s) => (
                    <span
                      key={s}
                      className="rounded-md border border-line bg-surface-muted px-2 py-0.5 text-[11px]"
                    >
                      {s}
                    </span>
                  ))}
                  {skills.length > 12 && (
                    <span className="text-[11px] text-ink-subtle">
                      +{skills.length - 12} more
                    </span>
                  )}
                </div>
              )}
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                Looking for
              </p>
              {keywords.length === 0 ? (
                <p className="mt-1 text-[12px] text-ink-subtle">No keywords yet.</p>
              ) : (
                <p className="mt-1.5 text-[12px] leading-relaxed text-ink-muted">
                  {keywords.join(", ")}
                </p>
              )}
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                Experience
              </p>
              {experience ? (
                <p className="mt-1.5 max-h-40 overflow-auto text-[12px] leading-relaxed text-ink-muted scrollbar-thin">
                  {experience}
                </p>
              ) : (
                <p className="mt-1 text-[12px] text-ink-subtle">No summary yet.</p>
              )}
            </div>

            <div className="rounded-md border border-dashed border-line bg-surface-muted px-3 py-2 text-[11px] text-ink-muted">
              {file
                ? `Resume loaded · ${file.name}`
                : "No resume uploaded — Forge can still search, but tailored docs work better with one."}
            </div>
          </div>
        </div>
      </aside>
    </form>
  );
}

function PreviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-line pb-2 last:border-0 last:pb-0">
      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
        {label}
      </span>
      <span className="truncate text-right text-[13px] font-medium">{value}</span>
    </div>
  );
}