"use client";

import { useEffect, useId, useRef, useState, type SyntheticEvent } from "react";
import { flushSync } from "react-dom";
import type { QuestionReply } from "@/application/balance-questions/answer-question";
import { checkQuestionText } from "@/application/balance-questions/parse-question";
import { MAX_EARLIER_QUESTIONS } from "@/domain/leave/balance-questions";
import { BalanceReply } from "./balance-reply";

/** Longer than the server ever needs, so that waiting always ends. */
const WAITING_LIMIT_MS = 20_000;

/** The person whose balance the box is about (FR-007). */
interface BoxUser {
  id: string;
  name: string;
}

interface Exchange {
  question: string;
  reply: QuestionReply;
}

async function askLeaveFlow(
  body: { question: string; earlierQuestions: string[]; boxUserId: string },
  signal: AbortSignal,
): Promise<QuestionReply> {
  try {
    const response = await fetch("/balance-questions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
    const reply = (await response.json()) as QuestionReply | null;
    if (response.ok && typeof reply?.kind === "string") {
      return reply;
    }
  } catch {
    // LeaveFlow was not reached, or its reply cannot be read.
  }
  return { kind: "SYSTEM_PROBLEM", ownBalances: null };
}

/**
 * One conversation of one person. It is forgotten when this component is
 * removed, and an answer that arrives after that is never shown (FR-007).
 */
function Conversation({ user }: { user: BoxUser }) {
  const id = useId();
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [question, setQuestion] = useState("");
  const [isWaiting, setIsWaiting] = useState(false);
  /** Why the last question was not accepted. */
  const [refusal, setRefusal] = useState<QuestionReply | null>(null);
  /** Set when this conversation cannot go on, because the person changed. */
  const [end, setEnd] = useState<QuestionReply | null>(null);
  const waiting = useRef<AbortController | null>(null);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => () => waiting.current?.abort(), []);

  useEffect(() => {
    // Show the newest question first, because its reply can be long.
    const newest = log.current?.lastElementChild;
    if (log.current && newest instanceof HTMLElement) {
      log.current.scrollTo({ top: newest.offsetTop - log.current.offsetTop });
    }
  }, [exchanges]);

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isWaiting) {
      return;
    }
    // The server checks this too. Checking here keeps a refused question out
    // of the conversation, also when the server cannot be reached.
    const problem = checkQuestionText(question);
    if (problem) {
      setRefusal(problem);
      return;
    }
    const controller = new AbortController();
    waiting.current = controller;
    const timer = setTimeout(() => controller.abort(), WAITING_LIMIT_MS);
    setIsWaiting(true);
    setRefusal(null);

    const reply = await askLeaveFlow(
      {
        question,
        earlierQuestions: exchanges
          .slice(-MAX_EARLIER_QUESTIONS)
          .map((exchange) => exchange.question),
        boxUserId: user.id,
      },
      controller.signal,
    );

    clearTimeout(timer);
    setIsWaiting(false);
    if (reply.kind === "EMPTY" || reply.kind === "TOO_LONG") {
      setRefusal(reply);
    } else if (reply.kind === "USER_SWITCHED" || reply.kind === "NO_USER") {
      setExchanges([]);
      setQuestion("");
      setEnd(reply);
    } else {
      setExchanges([...exchanges, { question: question.trim(), reply }]);
      setQuestion("");
    }
  }

  if (end) {
    return (
      <div role="alert">
        <BalanceReply reply={end} />
      </div>
    );
  }

  return (
    <>
      <p>
        Balance of <strong>{user.name}</strong>
      </p>
      <div
        ref={log}
        role="log"
        aria-label="Conversation"
        // Lets people scroll with the keyboard.
        tabIndex={0}
        // The minimum height keeps replies readable on a short screen, where
        // the whole box scrolls instead.
        className={`flex flex-col gap-4 overflow-y-auto wrap-anywhere ${exchanges.length > 0 ? "min-h-24" : "min-h-0"}`}
      >
        {exchanges.map((exchange, index) => (
          <div key={index}>
            <p className="font-semibold">
              <span className="sr-only">You asked: </span>
              {exchange.question}
            </p>
            <BalanceReply reply={exchange.reply} />
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <label htmlFor={`${id}-question`}>Your question</label>
        <input
          id={`${id}-question`}
          type="text"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          // Not "disabled", which would take the keyboard focus away.
          readOnly={isWaiting}
          // Keeps questions out of the browser's own memory (FR-011).
          autoComplete="off"
          aria-describedby={`${id}-notice`}
          className="w-full rounded border border-zinc-400 bg-background px-3 py-2"
        />
        {refusal && (
          <div role="alert">
            <BalanceReply reply={refusal} />
          </div>
        )}
        <p
          id={`${id}-notice`}
          className="text-sm text-zinc-600 dark:text-zinc-400"
        >
          The text of your questions is sent to an outside AI service. Do not
          enter personal or medical details.
        </p>
        <button
          type="submit"
          disabled={isWaiting}
          className="self-start rounded bg-foreground px-5 py-2 text-background disabled:opacity-60"
        >
          {isWaiting ? "Answering…" : "Ask"}
        </button>
      </form>
    </>
  );
}

/**
 * The box on every page. It stays in place when following links, so the
 * conversation continues there (FR-012).
 */
export function BalanceQuestionBox({
  user,
  choosePrompt,
}: {
  user: BoxUser | null;
  /** Shown instead of a conversation when no person is chosen. */
  choosePrompt: React.ReactNode;
}) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [conversationNumber, setConversationNumber] = useState(0);

  // Browsers can bring back a page that was left, including its memory. So
  // forget the conversation on leaving, and again on coming back (AS-1.10).
  useEffect(() => {
    const forget = () =>
      flushSync(() => setConversationNumber((number) => number + 1));
    const forgetIfRestored = (event: PageTransitionEvent) => {
      if (event.persisted) {
        forget();
      }
    };
    window.addEventListener("pagehide", forget);
    window.addEventListener("pageshow", forgetIfRestored);
    return () => {
      window.removeEventListener("pagehide", forget);
      window.removeEventListener("pageshow", forgetIfRestored);
    };
  }, []);

  return (
    <div className="fixed inset-x-4 bottom-4 z-10 flex flex-col items-end gap-2 sm:left-auto sm:w-96">
      <section
        id={`${id}-box`}
        aria-label="Ask about your balance"
        // Hidden, not removed: closing does not end the conversation.
        hidden={!isOpen}
        className={`max-h-[70dvh] w-full flex-col gap-3 overflow-y-auto rounded border border-zinc-400 bg-background p-4 shadow-lg ${isOpen ? "flex" : "hidden"}`}
      >
        {user ? (
          <Conversation key={`${user.id} ${conversationNumber}`} user={user} />
        ) : (
          choosePrompt
        )}
      </section>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={`${id}-box`}
        onClick={() => setIsOpen(!isOpen)}
        className="rounded bg-foreground px-5 py-2 text-background shadow-lg"
      >
        {isOpen ? "Close questions" : "Ask about my balance"}
      </button>
    </div>
  );
}
