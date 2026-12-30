import Link from "next/link";
import { Suspense } from "react";
import { requirePerson } from "./_components/require-person";

async function HomeContent() {
  await requirePerson("/");
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">LeaveFlow</h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        Manage your leave requests.
      </p>
      <ul className="flex flex-wrap justify-center gap-4 underline">
        <li>
          <Link href="/requests/new">Submit a leave request</Link>
        </li>
        <li>
          <Link href="/requests">See my requests</Link>
        </li>
      </ul>
    </>
  );
}

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <Suspense fallback={<p>Loading…</p>}>
        <HomeContent />
      </Suspense>
    </main>
  );
}
