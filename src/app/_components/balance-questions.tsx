import { getCurrentPerson } from "@/application/sign-in/current-person";
import { BalanceQuestionBox } from "./balance-question-box";

/** The question box, for the person signed in in this browser. */
export async function BalanceQuestions() {
  const person = await getCurrentPerson();
  return (
    person && <BalanceQuestionBox user={{ id: person.id, name: person.name }} />
  );
}
