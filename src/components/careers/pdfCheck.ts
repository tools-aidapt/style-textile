/**
 * A quick, client-side check that a PDF resume is something WF-02 can
 * actually screen, run before the file ever leaves the browser.
 *
 * It does not replace WF-02's own read of the file, and it deliberately does
 * NOT reject a genuine scan or phone photo of a CV: a PDF with under
 * `SCAN_FLOOR` characters of extractable text is exactly what WF-02 routes
 * to OCR (Claude reads the scan directly), and that already works for most
 * candidates who photograph or scan their CV. Blocking that case here would
 * remove a feature that works to guard against failures that were, in every
 * historical case, something else: an already-resolved credential outage, or
 * a file that is not really a valid PDF at all.
 *
 * What this does catch, matching WF-02's own thresholds exactly (see
 * "Read PDF fallback text" in WF-02's JSON, Final Workflows/Candidate
 * Process) so the frontend and the backend never disagree about what counts
 * as "too little to be a CV":
 *   - a file that will not even open as a PDF (corrupt, or mislabeled) —
 *     three of six scanned-PDF failures from 2026-11-24 to 2026-12-14 were
 *     exactly this ("The first four bytes of a PDF file must be %PDF");
 *   - a PDF with SOME text, but under 200 characters — readable, but far too
 *     short to be a CV (one historical case: 29 characters).
 */
import type { PDFDocumentProxy } from "pdfjs-dist";

/** Below this, it reads as a scan with no text layer — a job for OCR, not a rejection. */
const SCAN_FLOOR = 20;
/** At or above this many non-whitespace characters, it reads as a real CV. */
const MIN_SOLID_CHARS = 200;
/** A CV's content shows up on its first page or two; no need to read the whole file. */
const PAGES_TO_CHECK = 2;

const INVALID_PDF_MESSAGE =
  "This file doesn't open as a working PDF. Try saving or exporting it again, or attach your CV as a DOCX file.";
const TOO_SHORT_MESSAGE =
  "This PDF only has a little text in it — not enough to look like a CV. Please check you attached the right file.";

/** pdf.js, loaded on demand — most candidates never need this at all (a DOCX skips it entirely). */
const loadPdfJs = async () => {
  const pdfjs = await import("pdfjs-dist");
  // Vite resolves this to a hashed asset URL at build time; without it pdf.js
  // tries to fetch a worker from a CDN, which the CSP refuses.
  pdfjs.GlobalWorkerOptions.workerSrc = (await import("pdfjs-dist/build/pdf.worker.mjs?url")).default;
  return pdfjs;
};

const solidTextLength = async (doc: PDFDocumentProxy): Promise<number> => {
  let solid = 0;
  const pages = Math.min(doc.numPages, PAGES_TO_CHECK);
  for (let pageNumber = 1; pageNumber <= pages; pageNumber += 1) {
    const page = await doc.getPage(pageNumber);
    const content = await page.getTextContent();
    const text = content.items.map((item) => ("str" in item ? item.str : "")).join("");
    solid += text.replace(/\s/g, "").length;
    page.cleanup();
  }
  return solid;
};

/** Returns an error message if the PDF should be rejected, or null if it's fine to submit. */
export const checkResumePdf = async (file: File): Promise<string | null> => {
  let doc: PDFDocumentProxy | undefined;
  try {
    const pdfjs = await loadPdfJs();
    const bytes = await file.arrayBuffer();
    doc = await pdfjs.getDocument({
      data: new Uint8Array(bytes),
      isEvalSupported: false,
      useSystemFonts: false,
    }).promise;

    const solid = await solidTextLength(doc);
    if (solid >= SCAN_FLOOR && solid < MIN_SOLID_CHARS) return TOO_SHORT_MESSAGE;
    return null;
  } catch {
    return INVALID_PDF_MESSAGE;
  } finally {
    await doc?.destroy().catch(() => undefined);
  }
};

/** Only a PDF needs this; a DOCX always carries real, extractable text. */
export const checkResumeFile = (file: File): Promise<string | null> =>
  file.type === "application/pdf" ? checkResumePdf(file) : Promise.resolve(null);
