import { useCallback, useRef, useState } from "react";
import { FileText, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  file: File | null;
  onChange: (file: File | null) => void;
  accept?: string;
  maxBytes?: number;
  className?: string;
};

export function ResumeDropzone({
  file,
  onChange,
  accept = ".pdf,.docx",
  maxBytes = 5 * 1024 * 1024,
  className,
}: Props) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const acceptList = accept.split(",").map((s) => s.trim().toLowerCase());

  const handle = useCallback(
    (f: File | null) => {
      if (!f) {
        onChange(null);
        setError(null);
        return;
      }
      const name = f.name.toLowerCase();
      const okExt = acceptList.some((ext) => name.endsWith(ext));
      if (!okExt) {
        setError(`Only ${accept} are supported.`);
        return;
      }
      if (f.size > maxBytes) {
        setError(`File is larger than ${(maxBytes / 1024 / 1024).toFixed(0)}MB.`);
        return;
      }
      setError(null);
      onChange(f);
    },
    [acceptList, accept, maxBytes, onChange],
  );

  return (
    <div className={className}>
      <div
        onDragEnter={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handle(e.dataTransfer.files?.[0] ?? null);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={cn(
          "flex cursor-pointer items-center gap-3 rounded-md border border-dashed px-4 py-3 text-left transition",
          dragging
            ? "border-brand bg-brand-soft/60"
            : "border-line bg-surface hover:border-line-strong",
        )}
      >
        <span className="grid h-9 w-9 place-items-center rounded-md bg-primary-bg text-primary-fg">
          {file ? <FileText className="h-4 w-4" /> : <Upload className="h-4 w-4" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium">
            {file ? file.name : "Upload your resume"}
          </p>
          <p className="truncate text-[11px] text-ink-subtle">
            {file
              ? `${(file.size / 1024).toFixed(1)} KB · click to replace`
              : `PDF or DOCX · up to ${(maxBytes / 1024 / 1024).toFixed(0)}MB`}
          </p>
        </div>
        <span className="text-[11px] font-medium text-ink-muted">
          {file ? "Replace" : "Browse"}
        </span>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => handle(e.target.files?.[0] ?? null)}
        />
      </div>
      {error && <p className="mt-2 text-[11px] font-medium text-danger">{error}</p>}
    </div>
  );
}