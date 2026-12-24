import type { Metadata } from "next";
import { Suspense } from "react";
import { getCurrentStandInUser } from "@/application/stand-in-users";
import { NewRequest } from "../_components/new-request";

export const metadata: Metadata = { title: "New request – LeaveFlow" };

async function NewRequestForCurrentUser() {
  const user = await getCurrentStandInUser();
  if (!user) {
    return (
      <p>
        Choose who you are acting as in the menu at the top. Then you can submit
        a request.
      </p>
    );
  }
  // The key discards one person's entries when another is chosen.
  return <NewRequest key={user.id} userId={user.id} />;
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
