import { answerMyQuestion } from "@/application/balance-questions/answer-question";

/**
 * Used by the question box only. A server action would hold up other actions
 * in the same window while a question waits for the AI service (R6).
 */
export async function POST(request: Request): Promise<Response> {
  const body: unknown = await request.json().catch(() => null);
  return Response.json(await answerMyQuestion(body));
}
