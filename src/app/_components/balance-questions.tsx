import { getCurrentStandInUser } from "@/application/stand-in-users";
import { BalanceQuestionBox } from "./balance-question-box";
import { ChooseUserPrompt } from "./choose-user-prompt";

/** The question box, for the user chosen in this browser. */
export async function BalanceQuestions() {
  const user = await getCurrentStandInUser();
  return (
    <BalanceQuestionBox
      user={user && { id: user.id, name: user.name }}
      choosePrompt={
        <ChooseUserPrompt>
          Then you can ask about your balance.
        </ChooseUserPrompt>
      }
    />
  );
}
