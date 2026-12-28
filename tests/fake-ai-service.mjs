// Replaces the outside AI service in tests, so that they need no key, cost
// nothing and send nothing out (specs/004-leave-balance-questions, R9).
import { createServer } from "node:http";

/**
 * How to answer a question: a reading, or one of the ways to fail.
 * @typedef {object} FakeAnswer
 * @property {unknown} [reading] Returned as the reading, valid or not.
 * @property {"ERROR" | "SILENT" | "STALLED" | "DECLINED" | "DECLINED_PARTWAY" | "CUT_OFF"} [failure]
 * @property {number} [delayMs]
 */

/**
 * @typedef {object} ReceivedRequest
 * @property {import("node:http").IncomingHttpHeaders} headers
 * @property {any} body
 */

/** @param {string} text @param {string} stopReason */
const message = (text, stopReason) =>
  JSON.stringify({
    id: "msg_fake",
    type: "message",
    role: "assistant",
    model: "claude-haiku-5-5",
    content: text
      ? [
          { type: "thinking", thinking: "", signature: "fake" },
          { type: "text", text },
        ]
      : [],
    stop_reason: stopReason,
    stop_sequence: null,
    usage: { input_tokens: 1, output_tokens: 1 },
  });

/**
 * Starts the service on a free port of this computer.
 * @param {(asked: { question: string, earlierQuestions: string[] }) => FakeAnswer} answer
 */
export async function startFakeAiService(answer) {
  /** @type {ReceivedRequest[]} */
  const requests = [];

  const server = createServer(async (request, response) => {
    let text = "";
    for await (const chunk of request) {
      text += chunk;
    }
    const body = JSON.parse(text);
    requests.push({ headers: request.headers, body });

    const { reading, failure, delayMs } = answer(
      JSON.parse(body.messages[0].content),
    );
    if (failure === "SILENT") {
      return;
    }
    if (delayMs) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
    if (failure === "ERROR") {
      response.writeHead(500, { "content-type": "application/json" });
      response.end(
        JSON.stringify({
          type: "error",
          error: { type: "api_error", message: "Fake internal detail" },
        }),
      );
      return;
    }
    response.writeHead(200, { "content-type": "application/json" });
    if (failure === "STALLED") {
      response.write('{"id":');
    } else if (failure === "DECLINED") {
      response.end(message("", "refusal"));
    } else if (failure === "DECLINED_PARTWAY") {
      response.end(message('{"ownBalanceTypes":["AN', "refusal"));
    } else if (failure === "CUT_OFF") {
      response.end(message('{"ownBalanceTypes":["AN', "max_tokens"));
    } else {
      response.end(message(JSON.stringify(reading), "end_turn"));
    }
  });
  await new Promise((resolve) =>
    server.listen(0, "127.0.0.1", () => resolve(undefined)),
  );
  const address = /** @type {import("node:net").AddressInfo} */ (
    server.address()
  );

  return {
    url: `http://127.0.0.1:${address.port}`,
    requests,
    stop: () =>
      /** @type {Promise<void>} */ (
        new Promise((resolve) => {
          server.close(() => resolve());
          server.closeAllConnections();
        })
      ),
  };
}
