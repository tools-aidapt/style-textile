import { useEffect, useId, useRef, useState } from "react";
import { Check, FileText, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MAX_FILE_SIZE } from "./files";

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/**
 * A dropzone that actually accepts a drop. The previous control said "Drop
 * files here" but only handled a click, so a dragged file navigated the tab
 * away and lost the form.
 *
 * Validation lives here so both fields reject the same way, and the image
 * preview URL is created and revoked on a real lifecycle rather than in render.
 */
export const FileDrop = ({
  label,
  hint,
  accept,
  acceptedTypes,
  typeError,
  file,
  onChange,
  preview = false,
  required = false,
  externalError,
  contentCheck,
}: {
  label: string;
  hint: string;
  accept: string;
  acceptedTypes: string[];
  typeError: string;
  file: File | null;
  onChange: (file: File | null) => void;
  preview?: boolean;
  required?: boolean;
  /**
   * An error raised by the form rather than by this control — a submit with no
   * file attached. It clears itself as soon as a file is chosen, so the
   * message never outlives the problem.
   */
  externalError?: string;
  /**
   * A slower check that looks inside the file, past its type and size — on
   * the resume field, whether a PDF actually has enough readable text to be a
   * CV. Resolves to an error message to reject the file, or null to accept
   * it. Runs after the type/size check passes, and `onChange` is only called
   * once it resolves clean, so the field never "accepts" a file it is about
   * to reject.
   */
  contentCheck?: (candidate: File) => Promise<string | null>;
}) => {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [isOver, setIsOver] = useState(false);
  const [checking, setChecking] = useState(false);
  /**
   * Replacing a file mid-check must not let the OLD check's result land after
   * the NEW file has already been accepted or rejected — only the most
   * recent `take()` is allowed to act on what it finds.
   */
  const checkToken = useRef(0);
  /**
   * Drag events bubble, so moving the pointer from the zone onto the icon
   * inside it fired dragleave and the highlight flickered off and on for the
   * whole drag. Counting enter against leave tracks the zone as a whole:
   * feedback has to be continuous through a gesture, not per element.
   */
  const dragDepth = useRef(0);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const shownError = error ?? (checking || file ? undefined : externalError);

  // Own the object URL's lifecycle — creating one per render leaked them
  useEffect(() => {
    if (!preview || !file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file, preview]);

  const accepted = (candidate: File): boolean => {
    if (!acceptedTypes.includes(candidate.type)) {
      setError(typeError);
      return false;
    }
    if (candidate.size > MAX_FILE_SIZE) {
      setError("That file is over 5 MB. Please attach a smaller one.");
      return false;
    }
    setError(null);
    return true;
  };

  const take = async (candidate?: File) => {
    if (!candidate) return;
    if (!accepted(candidate)) return;

    if (!contentCheck) {
      onChange(candidate);
      return;
    }

    const token = (checkToken.current += 1);
    setChecking(true);
    const problem = await contentCheck(candidate);
    // A different file was dropped or picked while this one was being
    // checked — that newer call owns the field's state now, not this one.
    if (token !== checkToken.current) return;
    setChecking(false);

    if (problem) {
      setError(problem);
      return;
    }
    onChange(candidate);
  };

  const clear = () => {
    onChange(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-body-sm font-medium text-neutral-900">
        {label}
        {required ? (
          <span className="ml-1 text-error-text" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>

      <div
        onDragEnter={(e) => {
          e.preventDefault();
          dragDepth.current += 1;
          setIsOver(true);
        }}
        onDragOver={(e) => {
          // Without this the browser treats the zone as a non-target and
          // shows the "no drop" cursor over it
          e.preventDefault();
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (dragDepth.current === 0) setIsOver(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          dragDepth.current = 0;
          setIsOver(false);
          void take(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          "rounded-md border border-dashed p-6 text-center transition-colors duration-fast",
          isOver
            ? "border-navy-500 bg-navy-50 ring-2 ring-navy-200"
            : "border-neutral-200 bg-neutral-50/50 hover:border-neutral-300",
          shownError && "border-destructive bg-destructive/5",
        )}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          className="sr-only"
          aria-describedby={shownError ? errorId : undefined}
          aria-invalid={shownError ? true : undefined}
          onChange={(e) => void take(e.target.files?.[0])}
        />

        {checking ? (
          <div className="flex flex-col items-center gap-3 py-1">
            <div
              className="h-5 w-5 animate-spin rounded-full border-2 border-neutral-300 border-t-navy-500"
              aria-hidden="true"
            />
            <p className="text-body-sm text-neutral-600">Checking your file…</p>
          </div>
        ) : file ? (
          <div className="flex flex-col items-center gap-3">
            {preview && previewUrl ? (
              <img
                src={previewUrl}
                alt="Selected photo"
                className="h-24 w-24 rounded-md object-cover shadow-sm"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-50">
                <FileText className="h-5 w-5 text-navy-500" aria-hidden="true" />
              </div>
            )}

            <div className="min-w-0">
              <p className="flex items-center justify-center gap-1.5 text-body-sm font-medium text-neutral-900">
                <Check className="h-4 w-4 shrink-0 text-navy-500" aria-hidden="true" />
                <span className="truncate">{file.name}</span>
              </p>
              <p className="mt-0.5 text-caption tabular-nums text-neutral-600">
                {formatSize(file.size)}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => inputRef.current?.click()}
                className="text-navy-500"
              >
                Replace
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clear}
                className="text-neutral-600"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Remove
              </Button>
            </div>
          </div>
        ) : (
          <label htmlFor={inputId} className="block cursor-pointer">
            <Upload className="mx-auto h-6 w-6 text-neutral-500" aria-hidden="true" />
            <p className="mt-3 text-body-sm text-neutral-600">
              Drop a file here, or <span className="font-semibold text-navy-500">browse</span>
            </p>
            <p className="mt-1 text-caption text-neutral-500">{hint}</p>
          </label>
        )}
      </div>

      {shownError ? (
        <p id={errorId} role="alert" className="text-body-sm text-destructive">
          {shownError}
        </p>
      ) : null}
    </div>
  );
};
