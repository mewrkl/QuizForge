# Phase 5: prompt and parameter tuning (equivalent distractors)

- Date: 2026-11-29
- Model: gemini-3.5-flash-lite with the system instruction and structured output configured
- Input for every attempt: the same "Stacks and Queues (CS 1102, Lecture 7)" notes, 5 questions, mixed difficulty

## Problem found

In an app test, question 1 ("Which principle describes how a stack operates?") offered **"First in, last out (FILO)"** as a wrong choice next to the correct **"Last in, first out (LIFO)"**. FILO means the same as LIFO, so two choices were correct.

## Attempt 1: add a rule (system instruction v2)

Added to rule 3: *"Every distractor must be clearly wrong according to the notes: never use a synonym, abbreviation or equivalent of the correct answer (for example, "FILO" when the answer is "LIFO")."*

Result (AI Studio chat https://aistudio.google.com/prompts/1RaAEdM5i47vrADkWiE7K-EKdzsZjmQb5, Thinking level Minimal): FILO **still offered**. Its own `wrong_choice_reasons` said: "This is an incorrect acronym variation not supported by the notes." The model treated "not mentioned in the notes" as "wrong". Output: `outputs/tune-v2-stacks.json`. Screenshot: `screenshots/v2/tune1-filo-still-there.jpg`.

## Attempt 2: make it a self-check (system instruction v3, the current version)

Rule 3 now says: *"Every distractor must be factually false, not just missing from the notes. Before you reply, check each wrong choice: if a teacher would also accept it as correct (it means the same thing as the answer, or is a synonym, abbreviation or another name for it, such as "FILO" for "LIFO"), replace it with a different wrong choice."*

Result (https://aistudio.google.com/prompts/1ocBhrUXiUv3H4hZSnnYrmNGPCYDb8d9_, Minimal): FILO **still offered**. Output: `outputs/tune-v3-minimal-stacks.json`. At Thinking level Low (rerun of the same turn): still offered, labelled "FILO alternative".

## Attempt 3: raise the Thinking level (parameter tuning)

Same chat, Thinking level **Medium**, rerun: no equivalent distractor (question 1 choices: "Last in, first out" / "Last in, final out" / "Linear input, final output" / "Latest index, first operation"). Screenshot: `screenshots/v2/tune3-thinking-medium.jpg`.

Measured through the API with the same notes (2 runs per level, `thinkingConfig.thinkingLevel`):

| Thinking level | First text arrives | Full 5-question quiz | LIFO + FILO both offered |
|---|---|---|---|
| Minimal | 1.0–1.1 s | 3.3–3.6 s | 2 of 2 runs |
| Low | 0.9–1.1 s | 3.0–3.5 s | 1 of 2 runs |
| Medium | 3.8–4.7 s | 5.2–6.1 s | 0 of 2 runs |

## Decision (approved by the student)

Use **Thinking level Medium** with system instruction v3: correct questions matter more than about 2 extra seconds, and a full quiz still arrives in about 6 seconds. Set in `server/gemini.js` (`thinkingConfig`, overridable with `GEMINI_THINKING_LEVEL`).

Limitation: this was tested on one set of notes with 2 runs per level. It lowers the chance of equivalent distractors but cannot guarantee it, which is why the app shows "Double-check answers against your notes."
