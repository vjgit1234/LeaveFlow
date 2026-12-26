import { expect, test } from "@playwright/test";
import {
  ask,
  askAndExpect,
  box,
  conversation,
  FREE_FRIDAY,
  openBox,
  questionField,
  startAsEmployee1,
  withdrawAll,
} from "./balance-question-helpers";
import { actAs, submitRequest } from "./leave-request-helpers";

// The development server compiles pages during these tests.
test.slow();

test("helps when a question cannot be answered", async ({ page }) => {
  await page.goto("/");
  await actAs(page, "employee-2");
  await openBox(page);
  const help = conversation(page).getByRole("group", { name: "Help" });

  const expectHelp = async (count: number) => {
    await expect(help).toHaveCount(count);
    await expect(help.last()).toContainText("How much sick leave is left?");
    await expect(help.last()).toContainText("Annual: 15 days");
    await expect(help.last()).toContainText("Sick: 10 days");
    await expect(help.last()).toContainText("Unpaid: 10 days");
  };

  // AS-2.1
  await askAndExpect(
    page,
    "What is the weather tomorrow?",
    "I can only tell you how many days of leave you have left.",
  );
  await expectHelp(1);

  // AS-2.2
  await askAndExpect(
    page,
    "asdf qwerty",
    "I did not understand that question.",
  );
  await expectHelp(2);

  // AS-2.4: the fake AI service answers this question with an error.
  await askAndExpect(
    page,
    "Question that causes an error",
    "Your question could not be answered because of a system problem. Please try again later.",
  );
  await expectHelp(3);
});

test("AS-2.3: refuses an empty and a too long question", async ({ page }) => {
  await page.goto("/");
  await actAs(page, "employee-2");
  await openBox(page);
  const refusal = box(page).getByRole("alert");

  await ask(page, "   ");
  await expect(refusal).toHaveText("Type a question first.");

  const tooLong = "a".repeat(301);
  await ask(page, tooLong);
  await expect(refusal).toHaveText(
    "The question has 301 characters. Shorten it to 300 or fewer.",
  );
  await expect(questionField(page)).toHaveValue(tooLong);
  await expect(conversation(page)).toBeEmpty();
});

test("refuses questions about other people, whoever asks", async ({ page }) => {
  await startAsEmployee1(page);
  await submitRequest(page, {
    type: "ANNUAL",
    start: FREE_FRIDAY,
    end: FREE_FRIDAY,
  });
  await openBox(page);
  const refusal = "I can only answer questions about your own balance.";

  // AS-3.1
  await askAndExpect(page, "How many annual days does Morgan have?", refusal);
  await expect(conversation(page)).toContainText("Annual: 14 days");
  await expect(conversation(page)).not.toContainText("15");

  // AS-3.2
  await actAs(page, "manager-1");
  await expect(box(page)).toContainText("Balance of Morgan Specimen");
  await askAndExpect(page, "How many annual days does Avery have?", refusal);
  await expect(conversation(page)).toContainText("Annual: 15 days");
  await expect(conversation(page)).not.toContainText("14");

  await actAs(page, "employee-1");
  await withdrawAll(page);
});
