# Research: Leave Balance Questions

**Plan**: [plan.md](./plan.md) | **Date**: 2026-12-25

Every decision here has **Status: Proposed — pending Technical Lead acceptance** (Constitution §9.3).

Evidence marked *Trial* comes from running the Anthropic SDK 1.25.0 on Node 22.23.4 against a fake server on the same computer. No account was used, no real AI service was called, and no trial code is in the repository. How well and how fast a real service answers has **not** been measured yet (R9).

## R1. Which AI service *(security-sensitive, new dependency)*

- **Proposed decision**: Claude Haiku 5.5 (`claude-haiku-5-5`) through the Claude API, with Anthropic's standard data retention.

The service has one small job: read a short question and say which leave types it asks about. It never sees or produces a number.

| | **Claude Haiku 5.5** (Anthropic) | **GPT-6 Luna** (OpenAI) | **Gemini 3.5 Flash-Lite** (Google, paid tier) | Model on our own computer |
|---|---|---|---|---|
| Price per million tokens, input / output | $0.10 / $0.50 | $0.10 / $0.50 | $0.30 / $2.50 | No fee per question; needs suitable hardware |
| Standard retention of the text | Deleted within 30 days | Abuse logs up to 30 days | 55 days | None outside |
| Kept longer | Flagged as a policy violation: text up to 2 years, scores up to 7 years. Also feedback, and legal duties | When required by law, or to protect the service or others | Not stated beyond legal duties | — |
| Used to train models | No, unless we opt in or send feedback | No, unless we opt in | No on the paid tier; **the free tier may use it to improve products** | No |
| Setting that must be right | None found | `store: false` on the Responses API, which otherwise keeps responses for at least 30 days | Paid tier | — |
| Answer in a fixed format | Yes | Yes | Not checked | Depends on the model |
| Maker's description | For classification and other fast, high-volume tasks | For focused, high-volume tasks | — | — |

- **Rationale**: Claude Haiku 5.5 and GPT-6 Luna are practically equal on price and standard retention, and both suit the task. Claude is proposed because the standard setup keeps no extra copy that must be switched off. That is a small advantage. Gemini costs more and keeps text longer. A model on our own computer is best for privacy, but adds software to run and maintain, which §9.2.10 advises against for this pilot.
- **Conflict of interest**: This comparison was written by Claude, which Anthropic makes. The Technical Lead should weigh the recommendation with that in mind and check the sources below. Choosing GPT-6 Luna instead would change one file, one package and one key; the rest of the design stays the same.
- **Retention**: "Short retention is acceptable" (user, 2026-12-25) is taken to include 30 days as standard. **The Technical Lead must confirm this, including the longer periods for flagged text.** Retention agreements without storage need the provider's approval and are not proposed.
- **Cost**: About $0.0003 per question, or $0.30 per 1,000 questions. This is an estimate that assumes 1,000 input and 400 output tokens; the real figure is measured in R9. No cost limit has been set for the project, so a monthly spend limit in the Claude Console is recommended.
- **Other Claude models**: Sonnet 5.6 costs 20 times as much and Opus 5.6 costs 40 times as much. They are only worth considering if Haiku misses SC-002 or SC-003.

**Sources** (read 2026-12-25; prices and terms can change):

- Anthropic: [Claude Haiku 5.5](https://platform.claude.com/docs/en/models/haiku-5-5/overview), [retention](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data), [training](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training)
- OpenAI: [pricing](https://developers.openai.com/api/docs/pricing.md), [GPT-6 Luna](https://developers.openai.com/api/docs/models/gpt-6-luna), [data controls](https://developers.openai.com/api/docs/guides/your-data)
- Google: [pricing](https://aistudio.google.com/docs/pricing), [abuse monitoring](https://aistudio.google.com/docs/usage-policies)

## R2. What the AI does, and what LeaveFlow does

- **Proposed decision**: The AI turns a question into a small fixed-format *reading*: which of the person's own leave types are asked about, and whether the question also asks about an unknown leave type, another person or something else ([data-model.md](./data-model.md)). LeaveFlow checks the reading, decides the reply, looks up the balance and writes the sentence.
- **Rationale**: The AI never receives a balance or a name, and none of its text is shown. It therefore cannot invent a number (FR-003) or reveal anything about another person, however the question is worded (FR-006, AS-3.3). The worst result of a misreading is an answer about the wrong one of the person's *own* leave types, or a needless "I cannot answer that".
- **Alternatives considered**: Letting the AI write the answer (needs balances sent out, which FR-010 forbids); letting the AI call LeaveFlow functions (more steps and delay for no benefit); matching keywords without AI (sends nothing out, but handles varied wording and follow-ups poorly).

## R3. What is sent to the service

- **Proposed decision**: A fixed instruction, the fixed answer format, and the text of the question with at most 5 earlier questions. The questions are sent as JSON data, separate from the instruction. No user ID, name, balance, answer, request or reason is sent, and the service's optional user field is not used.
- **Evidence** *(Trial)*: The recorded request held only what LeaveFlow passed in, plus technical headers about the server (SDK version, operating system, Node version) and the key. The request comes from the LeaveFlow server, so the person's browser never contacts the service.
- **Limitation**: Anything that a person types is sent, including a name or medical detail. The notice in FR-010 asks them not to.

## R4. SDK or direct calls *(new dependency)*

- **Proposed decision**: Add the official package `@anthropic-ai/sdk`, pinned to 1.25.0. Use its fixed-format output with a plain JSON schema, and check the result with a hand-written function.
- **Evidence** *(Trial)*: Installing it added 8 packages in total, with no known vulnerabilities (`npm audit`) and an Apache-2.0 license for the SDK. The package does not need Zod.
- **Rationale**: Anthropic recommends the SDK, and it provides time limits, typed errors and format handling. LeaveFlow still checks the result itself, because the SDK does not check it against the schema, and the service may return a value with different capitalization.
- **Alternatives considered**: Direct calls with `fetch` (no dependency, but we would maintain error and format handling); a multi-provider library (an abstraction without an approved need, §9.2.10).

## R5. Time limit and failures

- **Proposed decision**: Stop waiting for the service after 4 seconds, without retrying. Use low effort and a 1,024-token output limit. Outcomes:

| What happens | Reply |
|---|---|
| Time limit, network error, missing or rejected key, limit reached, cut-off or invalid result | System problem, with own balances (FR-014) |
| The service declines the question for safety reasons | "Cannot answer", with help (FR-005) |
| Balances cannot be read | System problem without numbers. The question is not sent |

- **Rationale**: Leaves about 1 second of the 5 in SC-004 for everything else. The SDK's defaults (10 minutes, 2 retries) are far too long.
- **Evidence** *(Trial)*: The time limit worked, no retry was made, and a missing key, a server error and a cut-off result each raised an error that can be caught.
- **Risk**: The first use of the answer format in 24 hours takes longer, by an unknown amount. If it exceeds 4 seconds, that person sees the system-problem reply. R9 measures this.

## R6. How the browser asks

- **Proposed decision**: The question box sends a `POST` to one internal address, a Next.js route handler, which calls the application layer. The conversation is kept in the open page only and sent along with each question; the server keeps nothing.
- **Rationale**: Next.js runs server actions one at a time per browser window. While a question waited for up to 4 seconds, submitting a request or switching user in that window would have to wait too. The Next.js guide recommends a route handler for requests that change nothing.
- **Security**: The current user comes from the cookie on the server, as everywhere else. Another website cannot use the address on someone's behalf, because the cookie is `SameSite=Lax` and a question without a user is refused before anything is sent out.
- **Deviation**: Feature 003 decided against an HTTP address (its R12). This is a limited exception.
- **Alternatives considered**: A server action (blocks other actions, see above); storing the conversation on the server (FR-011 forbids it).

## R7. Conversation lifetime and switching user

- **Proposed decision**: The box is part of the root layout, which stays in place when following links, so the conversation continues across pages. It is tied to the stand-in user and starts empty when the user changes. It is also cleared when the page is left, because browsers can restore a whole page, including its memory, with the Back button (AS-1.10).
- **Switching in another window**: Each question carries the ID of the user the box was opened for, as in feature 003 (R2). If it no longer matches, the server refuses, the box is cleared and the person is asked to reload. The box always names the person whose balance it shows (FR-007), taken from the same source as the conversation.
- **Limitation**: After switching in window A, an open conversation in window B stays visible, correctly labelled with the earlier person's name, until window B is used for a question or reloaded. Feature 003's pages behave the same way.

## R8. Where the code lives

- **Proposed decision**: The AI service is called from one file in `src/data/`, which then covers "database and outside services". Rules for deciding the reply go in `src/domain/leave/`.
- **Rationale**: The existing lint rule already stops pages from importing `src/data/`. A new top-level folder for one file is unnecessary.
- **Key**: Read by the SDK on the server from `ANTHROPIC_API_KEY` in `.env`, which Git ignores. `.env.example` gets a commented-out line without a value. The client is created on first use, so the build needs no key (as in feature 003, R13).
- **Logs**: Only the kind of error and its status code are logged, never its message or the question. The SDK's own logging is switched off, because its debug level can print requests.

## R9. Testing with and without the real service

- **Proposed decision**: Two separate kinds of test.
  1. **Automated tests, including CI**: A small fake AI service on the same computer replaces the real one, through the SDK's standard `ANTHROPIC_BASE_URL` setting. No key, cost or outside traffic, and no test code in the application. The fake records what it receives, so tests can prove what is sent (FR-010).
  2. **Quality check with the real service**: `npm run eval:questions`, started by hand, asks every question in [test-questions.md](./test-questions.md) and reports SC-002, SC-003, answer times and token use. It is not part of CI.
- **When**: Before the pull request, and again whenever the model, the instruction or the answer format changes.
- **Rationale**: The fake shows that LeaveFlow handles readings correctly. Only the real service can show that questions are understood.
- **Limitation**: AI answers can vary between runs. The check runs the list 3 times, and every run must reach the targets. If a target is missed, the result is reported and the Technical Lead decides what to change.
- **Evidence** *(Trial)*: The SDK used the fake service through this setting.
