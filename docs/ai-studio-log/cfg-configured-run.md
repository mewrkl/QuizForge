# Phase 2 configuration and verification run

- AI Studio chat: https://aistudio.google.com/prompts/1AKhBr9D53m4f-SvsATM6x2sDvJyGPbb3 ("Practice Quiz: Stacks And Queues")
- Model: gemini-3.5-flash-lite. Thinking level: Minimal (AI Studio hides Temperature/Top-K/Top-P for Gemini 3.x models; the app sets temperature 0.3, topK 40, topP 0.95 in code).
- System instruction: "QuizForge tutor (final)", same text as `server/prompts/system-instruction.md`
- Structured outputs: ON, schema = `server/prompts/quiz.schema.json`
- Safety: Harassment, Hate and Sexually Explicit = Block most; Dangerous Content = Block some (the code uses BLOCK_LOW_AND_ABOVE and BLOCK_MEDIUM_AND_ABOVE)
- Date: 2026-11-29

## Input

Create a practice quiz with 5 multiple-choice questions at mixed difficulty from the following notes.

--- NOTES START ---
Stacks and Queues (CS 1102, Lecture 7)
Stack: LIFO (last in, first out). push(x) adds to the top, pop() removes and returns the top, peek() returns the top without removing it. Pop on an empty stack = underflow.
Uses: undo in editors, function call stack, checking balanced parentheses.
Queue: FIFO (first in, first out). enqueue(x) adds at the rear, dequeue() removes from the front.
Circular queue: rear wraps to index 0 when it reaches the end of the array, reusing freed slots.
All push/pop/enqueue/dequeue operations are O(1).
--- NOTES END ---

## Result

Full output: `outputs/cfg-sample-stacks-queues.json`. Checks:
- status ok, readability clear, topic "Stacks and Queues", subject "Computer Science", 5 key concepts
- 5 questions (difficulties: easy, medium, medium, hard, easy), each with 4 choices
- `wrong_choice_reasons` is an empty string at `correct_index` in all 5 questions, which confirms the array fix works
