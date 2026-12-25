/**
 * Logs what kind of error happened, but not its message: database messages
 * can contain the reason and other request details.
 */
export function logUnexpectedError(summary: string, error: unknown): void {
  const { name, code } =
    error instanceof Error
      ? (error as Error & { code?: unknown })
      : { name: "Unknown error", code: undefined };
  console.error(summary, { name, code });
}
