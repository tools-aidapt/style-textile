/** Upload rules, shared by both dropzones so they reject identically. */

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

/**
 * Legacy Word .doc (application/msword) is deliberately not listed: WF-02
 * always fails to read it ("not a zip file") - every .doc upload became a
 * manual-review card (9 cases from 2026-11-24 to 2026-12-14). Offering a
 * format that never works invites a failure the candidate never sees.
 */
export const RESUME_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export const IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png"];
