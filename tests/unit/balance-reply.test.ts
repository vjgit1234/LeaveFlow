import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BalanceReply, balanceSentence } from "@/app/_components/balance-reply";
import type { QuestionReply } from "@/application/balance-questions/answer-question";
import type { Balance, LeaveType } from "@/domain/leave/balances";

const balance = (leaveType: LeaveType, days: number): Balance => ({
  leaveType,
  halfDays: days * 2,
});
const OWN = [balance("ANNUAL", 5), balance("SICK", 10), balance("UNPAID", 9.5)];

const show = (reply: QuestionReply) =>
  renderToStaticMarkup(createElement(BalanceReply, { reply }));

describe("answer sentence (FR-013)", () => {
  it.each([
    [[balance("ANNUAL", 5)], "You have 5 Annual days left."],
    [[balance("ANNUAL", 14.5)], "You have 14.5 Annual days left."],
    [[balance("SICK", 0.5)], "You have 0.5 Sick days left."],
    [[balance("ANNUAL", 1)], "You have 1 Annual day left."],
    [[balance("UNPAID", 0)], "You have no Unpaid days left."],
    [
      [balance("SICK", 1), balance("UNPAID", 0)],
      "You have 1 Sick day and no Unpaid days left.",
    ],
    [OWN, "You have 5 Annual days, 10 Sick days and 9.5 Unpaid days left."],
  ])("words %j", (balances, sentence) => {
    expect(balanceSentence(balances)).toBe(sentence);
  });
});

describe("reply", () => {
  it("shows an answer without help or other figures", () => {
    expect(show({ kind: "ANSWER", balances: [OWN[0]], unanswered: [] })).toBe(
      "<p>You have 5 Annual days left.</p>",
    );
  });

  it.each([
    ["SOMETHING_ELSE", "I cannot answer the rest of your question."],
    ["UNKNOWN_LEAVE_TYPE", "LeaveFlow does not have that type of leave."],
    ["OTHER_PERSON", "I can only answer questions about your own balance."],
  ] as const)("adds a note for %s to an answer, without help", (part, note) => {
    expect(
      show({ kind: "ANSWER", balances: [OWN[1]], unanswered: [part] }),
    ).toBe(`<p>You have 10 Sick days left. ${note}</p>`);
  });

  it.each<[QuestionReply, string]>([
    [
      {
        kind: "CANNOT_ANSWER",
        unanswered: ["SOMETHING_ELSE"],
        ownBalances: OWN,
      },
      "I can only tell you how many days of leave you have left.",
    ],
    [
      { kind: "CANNOT_ANSWER", unanswered: ["OTHER_PERSON"], ownBalances: OWN },
      "I can only answer questions about your own balance.",
    ],
    [
      {
        kind: "CANNOT_ANSWER",
        unanswered: ["UNKNOWN_LEAVE_TYPE"],
        ownBalances: OWN,
      },
      "LeaveFlow does not have that type of leave.",
    ],
    [
      { kind: "NOT_UNDERSTOOD", ownBalances: OWN },
      "I did not understand that question.",
    ],
    [
      { kind: "SYSTEM_PROBLEM", ownBalances: OWN },
      "Your question could not be answered because of a system problem. Please try again later.",
    ],
  ])("shows help apart from the reply to %j", (reply, text) => {
    const [before, help] = show(reply).split('<div role="group"');
    expect(before).toBe(`<p>${text}</p>`);
    expect(help).toContain("What are my balances?");
    expect(help).toContain("Annual: 5 days");
    expect(help).toContain("Sick: 10 days");
    expect(help).toContain("Unpaid: 9.5 days");
  });

  it("shows no numbers when the balances cannot be read", () => {
    expect(show({ kind: "SYSTEM_PROBLEM", ownBalances: null })).toBe(
      "<p>Your question could not be answered because of a system problem. Please try again later.</p>",
    );
  });
});
