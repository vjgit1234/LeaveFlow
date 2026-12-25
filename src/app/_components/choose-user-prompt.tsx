/** Shown instead of a page's content when no stand-in user is chosen. */
export function ChooseUserPrompt({ children }: { children: string }) {
  return <p>Choose who you are acting as in the menu at the top. {children}</p>;
}
