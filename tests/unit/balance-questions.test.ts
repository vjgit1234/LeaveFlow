import { describe, expect, it } from "vitest";
import { decideReply, type Reading } from "@/domain/leave/balance-questions";
import type { Balance } from "@/domain/leave/balances";

const ANNUAL: Balance = { leaveType: "ANNUAL", halfDays: 29 };
const SICK: Balance = { leaveType: "SICK", halfDays: 20 };
const UNPAID: Balance = { leaveType: "UNPAID", halfDays: 0 };
const OWN = [ANNUAL, SICK, UNPAID];

const reply = (changes: Partial<Reading>) =>
  decideReply(
    {
      ownBalanceTypes: [],
      asksUnknownLeaveType: false,
      asksAboutOtherPerson: false,
      asksSomethingElse: false,
      ...changes,
    },
    OWN,
  );

describe("reply to a balance question", () => {
  it("answers with the one type asked about", () => {
    expect(reply({ ownBalanceTypes: ["SICK"] })).toEqual({
      kind: "ANSWER",
      balances: [SICK],
      unanswered: [],
    });
  });

  it("answers several types, always in the same order", () => {
    expect(reply({ ownBalanceTypes: ["UNPAID", "ANNUAL"] })).toEqual({
      kind: "ANSWER",
      balances: [ANNUAL, UNPAID],
      unanswered: [],
    });
  });

  it("AS-1.6: answers all three types", () => {
    expect(reply({ ownBalanceTypes: ["ANNUAL", "SICK", "UNPAID"] })).toEqual({
      kind: "ANSWER",
      balances: OWN,
      unanswered: [],
    });
  });

  it("answers the balance in a mixed question and notes the rest", () => {
    expect(
      reply({
        ownBalanceTypes: ["ANNUAL"],
        asksUnknownLeaveType: true,
        asksAboutOtherPerson: true,
        asksSomethingElse: true,
      }),
    ).toEqual({
      kind: "ANSWER",
      balances: [ANNUAL],
      unanswered: ["UNKNOWN_LEAVE_TYPE", "OTHER_PERSON", "SOMETHING_ELSE"],
    });
  });

  it.each([
    ["AS-2.1", { asksSomethingElse: true }, "SOMETHING_ELSE"],
    ["AS-3.1", { asksAboutOtherPerson: true }, "OTHER_PERSON"],
    ["edge case", { asksUnknownLeaveType: true }, "UNKNOWN_LEAVE_TYPE"],
  ])("%s: does not answer %j, but helps", (_scenario, changes, reason) => {
    expect(reply(changes)).toEqual({
      kind: "CANNOT_ANSWER",
      unanswered: [reason],
      ownBalances: OWN,
    });
  });

  it("AS-2.2: does not understand a question about nothing, but helps", () => {
    expect(reply({})).toEqual({ kind: "NOT_UNDERSTOOD", ownBalances: OWN });
  });
});
