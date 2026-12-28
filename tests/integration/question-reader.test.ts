import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { createQuestionReader } from "@/data/question-reader";
import { FAILURES, reading, startFakeReader } from "./balance-question-helpers";

const asked = { question: "And sick?", earlierQuestions: ["Annual days?"] };

describe("reading a question with the outside AI service", () => {
  let ai: Awaited<ReturnType<typeof startFakeReader>>;

  beforeAll(async () => {
    ai = await startFakeReader();
  });
  afterAll(async () => {
    await ai?.stop();
  });
  beforeEach(() => {
    ai.requests.length = 0;
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("FR-010: sends the texts and fixed settings, and nothing else", async () => {
    ai.answerWith({ reading: reading({ ownBalanceTypes: ["SICK"] }) });
    await ai.read(asked);
    await ai.read({ question: "Other text", earlierQuestions: [] });

    expect(ai.requests).toHaveLength(2);
    const [first, second] = ai.requests.map((request) => request.body);
    expect(Object.keys(first).sort()).toEqual([
      "max_tokens",
      "messages",
      "model",
      "output_config",
      "system",
    ]);
    expect(first).toMatchObject({
      model: "claude-haiku-5-5",
      max_tokens: 1024,
      output_config: { effort: "low", format: { type: "json_schema" } },
    });
    expect(first.messages).toHaveLength(1);
    expect(first.messages[0].role).toBe("user");
    expect(JSON.parse(first.messages[0].content)).toEqual(asked);
    // Everything apart from the texts is the same for every question.
    expect({ ...second, messages: null }).toEqual({ ...first, messages: null });
  });

  it("returns the reading", async () => {
    const expected = reading({
      ownBalanceTypes: ["ANNUAL", "SICK"],
      asksAboutOtherPerson: true,
    });
    ai.answerWith({ reading: expected });
    expect(await ai.read(asked)).toEqual(expected);
  });

  it("accepts other capitalization and removes duplicates", async () => {
    ai.answerWith({
      reading: { ...reading(), ownBalanceTypes: ["Annual", "ANNUAL", "sick"] },
    });
    expect((await ai.read(asked)).ownBalanceTypes).toEqual(["ANNUAL", "SICK"]);
  });

  it.each(["DECLINED", "DECLINED_PARTWAY"] as const)(
    "treats a declined question as something else: %s",
    async (failure) => {
      ai.answerWith({ failure });
      expect(await ai.read(asked)).toEqual(
        reading({ asksSomethingElse: true }),
      );
    },
  );

  it.each(FAILURES)("fails without a retry: %s", async (_name, answer) => {
    ai.answerWith(answer);
    await expect(ai.read(asked)).rejects.toThrow();
    expect(ai.requests).toHaveLength(1);
  });

  // The two waits run together, because each takes the full time limit.
  it("stops after 4 seconds without a retry", async () => {
    const waitFor = async (failure: "SILENT" | "STALLED") => {
      const service = await startFakeReader();
      try {
        service.answerWith({ failure });
        const start = performance.now();
        await expect(service.read(asked)).rejects.toThrow();
        const duration = performance.now() - start;
        expect(duration).toBeGreaterThan(3_900);
        expect(duration).toBeLessThan(4_900);
        expect(service.requests).toHaveLength(1);
      } finally {
        await service.stop();
      }
    };
    await Promise.all([waitFor("SILENT"), waitFor("STALLED")]);
  }, 10_000);

  it("fails without a key, and sends nothing", async () => {
    // Also hides any sign-in on this computer.
    const emptyDir = mkdtempSync(path.join(tmpdir(), "leaveflow-test-"));
    try {
      for (const name of Object.keys(process.env)) {
        if (name.startsWith("ANTHROPIC_")) {
          vi.stubEnv(name, undefined);
        }
      }
      vi.stubEnv("ANTHROPIC_CONFIG_DIR", emptyDir);
      vi.stubEnv("HOME", emptyDir);
      const read = createQuestionReader({ baseURL: ai.url });
      await expect(read(asked)).rejects.toThrow();
      expect(ai.requests).toHaveLength(0);
    } finally {
      rmSync(emptyDir, { recursive: true, force: true });
    }
  });
});
