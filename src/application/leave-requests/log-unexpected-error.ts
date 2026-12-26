/**
 * Logs what kind of error happened, but not its message: database messages
 * can contain the reason and other request details. Errors of the outside AI
 * service also have a status code.
 */
export function logUnexpectedError(summary: string, error: unknown): void {
  const { name, code, status } =
    error instanceof Error
      ? (error as Error & { code?: unknown; status?: unknown })
      : { name: "Unknown error", code: undefined, status: undefined };
  console.error(summary, {
    name,
    code,
    ...(status === undefined ? {} : { status }),
  });
}
