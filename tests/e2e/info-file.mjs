import { tmpdir } from "node:os";
import path from "node:path";

/** Where start-server.mjs tells the tests which database it uses. */
export const E2E_INFO_FILE = path.join(tmpdir(), "leaveflow-e2e.json");
