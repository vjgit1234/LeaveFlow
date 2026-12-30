// Replaces Google's sign-in in tests, so that they need no account and send
// nothing out (specs/005-sign-in, R8). It signs its replies like the real one.
import { createHash, randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { exportJWK, generateKeyPair, SignJWT } from "jose";

/**
 * What to change in the next replies, to test that they are refused.
 * @typedef {object} Changes
 * @property {string} [nonce]
 * @property {string} [issuer]
 * @property {string} [audience]
 * @property {boolean} [expired]
 * @property {boolean} [foreignSignature]
 * @property {boolean} [withoutEmail]
 * @property {boolean} [tokenError]
 */

/** @param {string} text */
const escape = (text) =>
  text.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`);

/** The page on which a test chooses an account. @param {URLSearchParams} asked */
const accountPage = (asked) => `<!doctype html>
<html lang="en"><title>Fake Google</title>
<h1>Choose an account</h1>
<form action="/auth">
${[...asked].map(([name, value]) => `<input type="hidden" name="${escape(name)}" value="${escape(value)}">`).join("\n")}
<label>Email <input name="account"></label>
<label><input type="checkbox" name="unconfirmed" value="yes"> Not confirmed</label>
<button>Continue</button>
<button name="error" value="access_denied">Cancel</button>
<button name="error" value="server_error">Problem</button>
</form></html>`;

/** Starts the service on a free port of this computer. */
export async function startFakeGoogle() {
  const own = await generateKeyPair("RS256");
  const foreign = await generateKeyPair("RS256");
  const key = {
    ...(await exportJWK(own.publicKey)),
    kid: "fake",
    alg: "RS256",
    use: "sig",
  };
  /** @type {URLSearchParams[]} */
  const signInRequests = [];
  /** @type {Map<string, URLSearchParams>} */
  const codes = new Map();
  /** @type {Changes} */
  let changes = {};
  let url = "";

  /** @param {URLSearchParams} asked */
  const signReply = (asked) => {
    const now = Math.floor(Date.now() / 1000);
    return new SignJWT({
      ...(changes.withoutEmail
        ? {}
        : {
            email: asked.get("account"),
            email_verified: !asked.has("unconfirmed"),
          }),
      nonce: changes.nonce ?? asked.get("nonce"),
    })
      .setProtectedHeader({ alg: "RS256", kid: "fake" })
      .setIssuer(changes.issuer ?? url)
      .setAudience(changes.audience ?? asked.get("client_id") ?? "")
      .setSubject("fake-account-number")
      .setIssuedAt(changes.expired ? now - 7200 : now)
      .setExpirationTime(changes.expired ? now - 3600 : now + 3600)
      .sign(changes.foreignSignature ? foreign.privateKey : own.privateKey);
  };

  const server = createServer(async (request, response) => {
    const address = new URL(request.url ?? "/", url);
    /** @param {unknown} body @param {number} [status] */
    const json = (body, status = 200) => {
      response.writeHead(status, { "content-type": "application/json" });
      response.end(JSON.stringify(body));
    };

    switch (address.pathname) {
      case "/.well-known/openid-configuration":
        return json({
          issuer: url,
          authorization_endpoint: `${url}/auth`,
          token_endpoint: `${url}/token`,
          jwks_uri: `${url}/keys`,
          response_types_supported: ["code"],
          subject_types_supported: ["public"],
          id_token_signing_alg_values_supported: ["RS256"],
          code_challenge_methods_supported: ["S256"],
        });
      case "/keys":
        return json({ keys: [key] });
      case "/auth": {
        const asked = address.searchParams;
        if (!asked.has("account") && !asked.has("error")) {
          signInRequests.push(asked);
          response.writeHead(200, { "content-type": "text/html" });
          response.end(accountPage(asked));
          return;
        }
        const back = new URL(asked.get("redirect_uri") ?? "");
        back.searchParams.set("state", asked.get("state") ?? "");
        const error = asked.get("error");
        if (error) {
          back.searchParams.set("error", error);
        } else {
          const code = randomUUID();
          codes.set(code, asked);
          back.searchParams.set("code", code);
        }
        response.writeHead(303, { location: back.href });
        response.end();
        return;
      }
      case "/token": {
        let text = "";
        for await (const chunk of request) {
          text += chunk;
        }
        const sent = new URLSearchParams(text);
        const code = sent.get("code") ?? "";
        const asked = codes.get(code);
        // Each code works once, like Google's.
        codes.delete(code);
        const challenge = createHash("sha256")
          .update(sent.get("code_verifier") ?? "")
          .digest("base64url");
        if (
          changes.tokenError ||
          !asked ||
          asked.get("code_challenge") !== challenge ||
          asked.get("redirect_uri") !== sent.get("redirect_uri")
        ) {
          return json(
            {
              error: "invalid_grant",
              error_description: "Fake internal detail",
            },
            400,
          );
        }
        return json({
          access_token: "fake-access",
          token_type: "Bearer",
          expires_in: 3600,
          id_token: await signReply(asked),
        });
      }
      default:
        return json({ error: "not_found" }, 404);
    }
  });
  await new Promise((resolve) =>
    server.listen(0, "127.0.0.1", () => resolve(undefined)),
  );
  const { port } = /** @type {import("node:net").AddressInfo} */ (
    server.address()
  );
  url = `http://127.0.0.1:${port}`;

  return {
    url,
    /** What LeaveFlow asked for, once for each time the account page opened. */
    signInRequests,
    /** @param {Changes} next */
    changeReplies: (next) => {
      changes = next;
    },
    stop: () =>
      /** @type {Promise<void>} */ (
        new Promise((resolve) => {
          server.close(() => resolve());
          server.closeAllConnections();
        })
      ),
  };
}
