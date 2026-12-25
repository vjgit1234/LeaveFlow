import type { Metadata } from "next";
import { Suspense } from "react";
import { ChooseUserPrompt } from "@/app/_components/choose-user-prompt";
import { getCurrentStandInUser } from "@/application/stand-in-users";
import { NewRequest } from "../_components/new-request";

export const metadata: Metadata = { title: "New request – LeaveFlow" };

async function NewRequestForCurrentUser() {
  const user = await getCurrentStandInUser();
  if (!user) {
    return <ChooseUserPrompt>Then you can submit a request.</ChooseUserPrompt>;
  }
  // The key discards one person's entries when another is chosen.
  return <NewRequest key={user.id} userId={user.id} userName={user.name} />;
}

export default function NewRequestPage() {
  return (
    <main className="mx-auto w-full max-w-xl p-4 sm:p-8">
      <h1 className="mb-6 text-2xl font-semibold">New leave request</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <NewRequestForCurrentUser />
      </Suspense>
    </main>
  );
}
