import type { QuestionReply } from "@/application/balance-questions/answer-question";
import type { UnansweredPart } from "@/domain/leave/balance-questions";
import type { Balance } from "@/domain/leave/balances";
import { formatDays, LEAVE_TYPE_LABELS } from "./leave-format";
import { SignInLink } from "./sign-in-link";

const REASONS: Record<UnansweredPart, string> = {
  UNKNOWN_LEAVE_TYPE: "LeaveFlow does not have that type of leave.",
  OTHER_PERSON: "I can only answer questions about your own balance.",
  SOMETHING_ELSE: "I can only tell you how many days of leave you have left.",
};

/** Added to an answer when only a part of the question was answered. */
const NOTES: Record<UnansweredPart, string> = {
  ...REASONS,
  SOMETHING_ELSE: "I cannot answer the rest of your question.",
};

const EXAMPLE_QUESTIONS = [
  "How many annual leave days do I have left?",
  "How much sick leave is left?",
  "What are my balances?",
];

/** For example "You have 14.5 Annual days and no Sick days left." */
export function balanceSentence(balances: readonly Balance[]): string {
  const parts = balances.map(({ leaveType, halfDays }) => {
    const label = LEAVE_TYPE_LABELS[leaveType];
    if (halfDays === 2) {
      return `1 ${label} day`;
    }
    return `${halfDays === 0 ? "no" : halfDays / 2} ${label} days`;
  });
  const last = parts.pop();
  const list = parts.length > 0 ? `${parts.join(", ")} and ${last}` : last;
  return `You have ${list} left.`;
}

function replyText(reply: QuestionReply): string {
  switch (reply.kind) {
    case "ANSWER":
      return [
        balanceSentence(reply.balances),
        ...reply.unanswered.map((part) => NOTES[part]),
      ].join(" ");
    case "CANNOT_ANSWER":
      return reply.unanswered.map((part) => REASONS[part]).join(" ");
    case "NOT_UNDERSTOOD":
      return "I did not understand that question.";
    case "SYSTEM_PROBLEM":
    case "INVALID_REQUEST":
      return "Your question could not be answered because of a system problem. Please try again later.";
    case "NOT_SIGNED_IN":
      return "You are not signed in any more.";
    case "USER_SWITCHED":
      return "Another person signed in in another window. Reload the page to continue.";
    case "EMPTY":
      return "Type a question first.";
    case "TOO_LONG":
      return `The question has ${reply.length} characters. Shorten it to ${reply.maxLength} or fewer.`;
  }
}

/** Example questions and own balances, apart from any answer (FR-005). */
function Help({ ownBalances }: { ownBalances: readonly Balance[] }) {
  return (
    <div
      role="group"
      aria-label="Help"
      className="mt-2 border-l-4 border-zinc-300 pl-3 text-sm dark:border-zinc-700"
    >
      <p>Questions that I can answer, for example:</p>
      <ul className="list-disc pl-5">
        {EXAMPLE_QUESTIONS.map((question) => (
          <li key={question}>{question}</li>
        ))}
      </ul>
      <p className="mt-2">Your own balances now:</p>
      <ul className="list-disc pl-5">
        {ownBalances.map(({ leaveType, halfDays }) => (
          <li key={leaveType}>
            {LEAVE_TYPE_LABELS[leaveType]}: {formatDays(halfDays)}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Words a reply. Every number comes from LeaveFlow itself (FR-010). */
export function BalanceReply({ reply }: { reply: QuestionReply }) {
  return (
    <>
      <p>{replyText(reply)}</p>
      {reply.kind === "NOT_SIGNED_IN" && <SignInLink />}
      {"ownBalances" in reply && reply.ownBalances && (
        <Help ownBalances={reply.ownBalances} />
      )}
    </>
  );
}
