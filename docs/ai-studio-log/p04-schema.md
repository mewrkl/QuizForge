# Prompt 4: Phase 2, JSON schema draft

- Model: gemini-3.5-flash-lite, Thinking level: Minimal; same chat as Prompts 1–3
- Date: 2026-11-29

## Input prompt

Write a JSON schema for the quiz this system instruction produces. It needs:
- a status (ok or rejected) and a reason
- the topic and the subject
- how readable the notes were (clear, partial, unreadable)
- 3 to 6 key concepts
- a list of questions, each with the question text, exactly 4 choices, the index of the correct choice, explanation steps, a one-line reason why each wrong choice is wrong, and a difficulty (easy, medium, hard)

## Output (verbatim)

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "QuizResponse",
  "type": "object",
  "required": ["status", "reason", "topic", "subject", "readability", "key_concepts", "questions"],
  "properties": {
    "status": {
      "type": "string",
      "enum": ["ok", "rejected"],
      "description": "Indicates whether the notes were successfully processed or rejected as non-study material."
    },
    "reason": {
      "type": "string",
      "description": "Explanation for the status (e.g., why it was rejected, or summary of processing)."
    },
    "topic": {
      "type": "string",
      "description": "The specific topic or chapter derived from the notes."
    },
    "subject": {
      "type": "string",
      "description": "The broader academic subject or course name."
    },
    "readability": {
      "type": "string",
      "enum": ["clear", "partial", "unreadable"],
      "description": "Assessment of how legible the input notes/images were."
    },
    "key_concepts": {
      "type": "array",
      "items": { "type": "string" },
      "minItems": 3,
      "maxItems": 6,
      "description": "List of 3 to 6 key concepts extracted from the notes."
    },
    "questions": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["question_text", "choices", "correct_index", "explanation_steps", "wrong_choice_reasons", "difficulty"],
        "properties": {
          "question_text": { "type": "string", "description": "The text of the multiple-choice question." },
          "choices": {
            "type": "array",
            "items": { "type": "string" },
            "minItems": 4,
            "maxItems": 4,
            "description": "Exactly 4 possible choices for the question."
          },
          "correct_index": {
            "type": "integer",
            "minimum": 0,
            "maximum": 3,
            "description": "The zero-based index of the correct choice in the choices array."
          },
          "explanation_steps": {
            "type": "array",
            "items": { "type": "string" },
            "description": "Step-by-step breakdown explaining why the correct answer is right."
          },
          "wrong_choice_reasons": {
            "type": "object",
            "additionalProperties": { "type": "string" },
            "description": "A mapping or list providing a one-line reason why each incorrect choice is wrong."
          },
          "difficulty": {
            "type": "string",
            "enum": ["easy", "medium", "hard"],
            "description": "The cognitive difficulty level of the question."
          }
        }
      },
      "description": "The list of generated multiple-choice questions based on the notes."
    }
  }
}
```

## Modification made (for the logbook)

Approved by the student and saved as `server/prompts/quiz.schema.json`:

- **Kept:** every field name and enum as AI Studio wrote them.
- **Removed:** `$schema` and `title`, which are not part of the schema subset Gemini's Structured Output accepts.
- **Changed:** `wrong_choice_reasons` went from an object with free-form keys to an array of exactly 4 strings in the same order as `choices`, with an empty string for the correct one. Gemini cannot reliably fill free-form object keys, and the app needs to know which line belongs to which choice.
- **Added:** `questions.maxItems: 10` (the app's maximum) and `explanation_steps.minItems: 1`.
