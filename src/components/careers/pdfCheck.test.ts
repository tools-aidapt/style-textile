import { describe, expect, it } from "vitest";
import { checkResumeFile } from "./pdfCheck";

/**
 * pdf.js spawns its own worker, which (like `rasterisePdf` in
 * src/onboarding/media/pdf.ts) is not exercised under jsdom — this suite
 * covers the part that does not depend on it: a non-PDF file must never
 * trigger a pdf.js load at all, so a DOCX resume is never slowed down or
 * put at risk of this check's failure mode.
 */
describe("checkResumeFile", () => {
  it("accepts a DOCX without inspecting its contents", async () => {
    const docx = new File(["not actually parsed"], "cv.docx", {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    await expect(checkResumeFile(docx)).resolves.toBeNull();
  });

  it("accepts any other non-PDF type the same way", async () => {
    const file = new File(["x"], "cv.txt", { type: "text/plain" });
    await expect(checkResumeFile(file)).resolves.toBeNull();
  });
});
