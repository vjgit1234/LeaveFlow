import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChooseUserPrompt } from "@/app/_components/choose-user-prompt";
import { getMyRequest } from "@/application/leave-requests/queries";
import { getCurrentStandInUser } from "@/application/stand-in-users";
import { ChangeRequest } from "../../_components/change-request";

export const metadata: Metadata = { title: "Change request – LeaveFlow" };

function NothingToChange({ children }: { children: string }) {
  return (
    <>
      <p>{children}</p>
      <p className="mt-4">
        <Link href="/requests" className="underline">
          Back to my requests
        </Link>
      </p>
    </>
  );
}

async function ChangeMyRequest({ id }: { id: string }) {
  const user = await getCurrentStandInUser();
  if (!user) {
    return (
      <ChooseUserPrompt>Then you can change your requests.</ChooseUserPrompt>
    );
  }
  const result = await getMyRequest(id);
  if (!result.ok) {
    return (
      <NothingToChange>
        This request was not found among your requests.
      </NothingToChange>
    );
  }
  if (result.request.status !== "PENDING") {
    return (
      <NothingToChange>
        This request was withdrawn, so it can no longer be changed.
      </NothingToChange>
    );
  }
  return (
    <ChangeRequest
      key={`${user.id}-${id}`}
      userId={user.id}
      userName={user.name}
      request={result.request}
    />
  );
}

export default function ChangeRequestPage({
  params,
}: PageProps<"/requests/[id]/edit">) {
  return (
    <main className="mx-auto w-full max-w-xl p-4 sm:p-8">
      <h1 className="mb-6 text-2xl font-semibold">Change leave request</h1>
      <Suspense fallback={<p>Loading…</p>}>
        {params.then(({ id }) => (
          <ChangeMyRequest id={id} />
        ))}
      </Suspense>
    </main>
  );
}
