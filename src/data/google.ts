import * as client from "openid-client";

// The only file that talks to Google. It asks for nothing but the email
// address, and sends nothing about leave (specs/005-sign-in, R1).

const GOOGLE_ISSUER = "https://accounts.google.com";

const TIME_LIMIT_SECONDS = 5;

export interface GoogleSettings {
  clientId: string;
  clientSecret: string;
  /** LeaveFlow's own address, such as https://leaveflow.example.com. */
  leaveFlowUrl: string;
  /** The address of a fake Google. Ignored in production. */
  testIssuer?: string;
}

/** Values that tie Google's reply to the browser that asked for it. */
export interface SignInSecrets {
  state: string;
  nonce: string;
  codeVerifier: string;
}

export interface GoogleAccount {
  /** Missing if Google did not report one. */
  email: string | null;
  isConfirmed: boolean;
}

export interface GoogleSignIn {
  start(): Promise<{ url: string; secrets: SignInSecrets }>;
  /** Checks the reply, or throws if anything about it is wrong. */
  readReply(
    parameters: URLSearchParams,
    secrets: SignInSecrets,
  ): Promise<GoogleAccount>;
}

export function createGoogleSignIn(settings: GoogleSettings): GoogleSignIn {
  const returnAddress = new URL(
    "/sign-in/google/callback",
    settings.leaveFlowUrl,
  ).href;
  let configuration: Promise<client.Configuration> | undefined;

  function discover(): Promise<client.Configuration> {
    const testIssuer =
      process.env.NODE_ENV === "production" ? undefined : settings.testIssuer;
    return client.discovery(
      new URL(testIssuer ?? GOOGLE_ISSUER),
      settings.clientId,
      settings.clientSecret,
      undefined,
      {
        timeout: TIME_LIMIT_SECONDS,
        execute: [
          // Also checks the signature of Google's reply.
          client.enableNonRepudiationChecks,
          ...(testIssuer ? [client.allowInsecureRequests] : []),
        ],
      },
    );
  }

  /** Google's addresses and keys. Asked for again after a failure. */
  function getConfiguration(): Promise<client.Configuration> {
    configuration ??= discover().catch((error: unknown) => {
      configuration = undefined;
      throw error;
    });
    return configuration;
  }

  return {
    async start() {
      const secrets = {
        state: client.randomState(),
        nonce: client.randomNonce(),
        codeVerifier: client.randomPKCECodeVerifier(),
      };
      const url = client.buildAuthorizationUrl(await getConfiguration(), {
        redirect_uri: returnAddress,
        scope: "openid email",
        // Always lets people choose the account, also after a refusal.
        prompt: "select_account",
        state: secrets.state,
        nonce: secrets.nonce,
        code_challenge: await client.calculatePKCECodeChallenge(
          secrets.codeVerifier,
        ),
        code_challenge_method: "S256",
      });
      return { url: url.href, secrets };
    },

    async readReply(parameters, secrets) {
      const reply = await client.authorizationCodeGrant(
        await getConfiguration(),
        // Built from the setting, never from the address in the request.
        new URL(`${returnAddress}?${parameters}`),
        {
          expectedState: secrets.state,
          expectedNonce: secrets.nonce,
          pkceCodeVerifier: secrets.codeVerifier,
          idTokenExpected: true,
        },
      );
      const claims = reply.claims();
      const email = claims?.email;
      const confirmed: unknown = claims?.email_verified;
      return {
        email: typeof email === "string" ? email : null,
        isConfirmed: confirmed === true || confirmed === "true",
      };
    },
  };
}

let googleSignIn: GoogleSignIn | undefined;

/**
 * Sign-in with the settings of this computer, or null if one is missing. They
 * are read on first use, because `next build` must not need them.
 */
export function getGoogleSignIn(): GoogleSignIn | null {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, LEAVEFLOW_URL } = process.env;
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !LEAVEFLOW_URL) {
    return null;
  }
  googleSignIn ??= createGoogleSignIn({
    clientId: GOOGLE_CLIENT_ID,
    clientSecret: GOOGLE_CLIENT_SECRET,
    leaveFlowUrl: LEAVEFLOW_URL,
    testIssuer: process.env.GOOGLE_ISSUER,
  });
  return googleSignIn;
}
