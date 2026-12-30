// Shows the record of sign-ins. For the technical administrator
// (specs/005-sign-in, R7, R9). Usage: npm run sign-ins
import { readRecord, type RecordedEvent } from "@/application/sign-in/record";
import { openDatabase, run } from "./database.mjs";

const KINDS: Record<RecordedEvent["kind"], string> = {
  SIGNED_IN: "Signed in",
  NOT_LISTED: "Refused: not on the list",
  EMAIL_NOT_CONFIRMED: "Refused: address not confirmed by Google",
  FAILED: "Refused: Google's reply was not accepted",
  SIGNED_OUT: "Signed out",
};

await run(async () => {
  const events = await readRecord(openDatabase(), new Date());
  return events.length > 0
    ? events
        .map(
          ({ kind, email, at }) =>
            // Control characters could change what a terminal shows.
            `${at.toISOString()}  ${KINDS[kind]}  ${(email ?? "(no address)").replace(/\p{C}/gu, "?")}`,
        )
        .join("\n")
    : "The record of the last 90 days is empty.";
});
