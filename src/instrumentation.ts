/** Next.js calls this once when the server starts. */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { cleanUpDaily } = await import("@/application/sign-in/clean-up");
    await cleanUpDaily();
  }
}
