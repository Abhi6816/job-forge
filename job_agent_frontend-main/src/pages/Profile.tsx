import { ProfileForm } from "@/components/forms/ProfileForm";

export default function Profile() {
  return (
    <div className="space-y-6">
      <header className="border-b border-line pb-5">
        <p className="text-eyebrow">Profile</p>
        <h2 className="mt-2 text-[28px] font-semibold leading-tight tracking-tight">
          Your career context
        </h2>
        <p className="mt-1.5 max-w-xl text-[13px] text-ink-muted">
          Edit any field and Forge uses the latest version. Changes save when you hit Save.
        </p>
      </header>
      <ProfileForm />
    </div>
  );
}