import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export function TagInput({
  value,
  onChange,
  placeholder,
  max,
  className,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  max?: number;
  className?: string;
}) {
  const [draft, setDraft] = useState("");
  const ref = useRef<HTMLInputElement>(null);

  function commit(raw: string) {
    const parts = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!parts.length) return;
    const next: string[] = [...value];
    for (const p of parts) {
      if (max && next.length >= max) break;
      if (!next.includes(p)) next.push(p);
    }
    onChange(next);
    setDraft("");
  }

  function remove(tag: string) {
    onChange(value.filter((t) => t !== tag));
  }

  return (
    <div
      onClick={() => ref.current?.focus()}
      className={cn(
        "flex min-h-[44px] flex-wrap items-center gap-1.5 rounded-md border border-line bg-surface px-2 py-1.5",
        className,
      )}
    >
      {value.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-muted px-2 py-0.5 text-[12px] font-medium"
        >
          {tag}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              remove(tag);
            }}
            aria-label={`Remove ${tag}`}
            className="grid h-4 w-4 place-items-center rounded text-ink-subtle hover:text-ink"
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        ref={ref}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            commit(draft);
          } else if (e.key === "Backspace" && draft === "" && value.length) {
            remove(value[value.length - 1]);
          }
        }}
        onBlur={() => draft && commit(draft)}
        placeholder={value.length === 0 ? placeholder : undefined}
        className="flex-1 min-w-[120px] bg-transparent px-1.5 py-1 text-[13px] outline-none placeholder:text-ink-subtle"
      />
      {max && (
        <span className="ml-auto font-mono text-[10px] text-ink-subtle">
          {value.length} / {max}
        </span>
      )}
    </div>
  );
}