import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requirePerson } from "@/app/_components/require-person";
import { getMyRequest } from "@/application/leave-requests/queries";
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
  const user = await requirePerson(`/requests/${encodeURIComponent(id)}/edit`);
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
