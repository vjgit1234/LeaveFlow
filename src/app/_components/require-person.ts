import { redirect } from "next/navigation";
import type { Person } from "@/application/people/person";
import { getCurrentPerson } from "@/application/sign-in/current-person";

/** The signed-in person. Everyone else is sent to the sign-in page. */
export async function requirePerson(path: string): Promise<Person> {
  const person = await getCurrentPerson();
  if (!person) {
    redirect(`/sign-in?${new URLSearchParams({ next: path })}`);
  }
  return person;
}
