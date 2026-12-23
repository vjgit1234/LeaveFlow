import { expect, it } from "vitest";

// Deliberate failure to verify protection of main (specs/001-ci T007).
// Never merge this file.
it("fails on purpose", () => {
  expect(true).toBe(false);
});
