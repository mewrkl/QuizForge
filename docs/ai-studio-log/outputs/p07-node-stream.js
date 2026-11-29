import { GoogleGenAI, Type } from '@google/genai';
import * as dotenv from 'dotenv';

dotenv.config();

// Initialize the SDK. It automatically picks up GEMINI_API_KEY from the environment.
const ai = new GoogleGenAI();

/**
 * Generates and streams a structured quiz based on text notes and an optional file (image/PDF).
 * 
 * @param {string} notes - The raw text notes provided by the user.
 * @param {string} [fileBase64] - Optional base64-encoded string of an image or PDF.
 * @param {string} [mimeType] - The MIME type of the file (e.g., 'image/jpeg', 'application/pdf').
 * @param {number} [numQuestions=5] - Number of questions to generate.
 * @param {string} [difficulty='Mixed'] - Target difficulty level.
 */
export async function streamQuiz(
  notes, 
  fileBase64 = null, 
  mimeType = null, 
  numQuestions = 5, 
  difficulty = 'Mixed'
) {
  // 1. Define the System Instruction enforcing pedagogical best practices
  const systemInstruction = `
    You are QuizForge, an expert AI tutor and instructional designer. 
    Your task is to generate high-quality practice quizzes from provided study materials. 
    Ensure questions test comprehension rather than mere rote memorization. 
    Provide clear step-by-step explanations and constructive reasons for why incorrect choices are wrong.
  `;

  // 2. Define the JSON Schema matching the expected output structure precisely
  const quizSchema = {
    type: Type.OBJECT,
    properties: {
      questions: {
        type: Type.ARRAY,
        description: "List of generated quiz questions.",
        items: {
          type: Type.OBJECT,
          properties: {
            question_text: {
              type: Type.STRING,
              description: "The clear, well-phrased question."
            },
            choices: {
              type: Type.ARRAY,
              description: "Exactly 4 possible answer choices.",
              items: { type: Type.STRING },
              minItems: 4,
              maxItems: 4
            },
            correct_index: {
              type: Type.INTEGER,
              description: "The 0-based index of the correct choice (0, 1, 2, or 3)."
            },
            explanation_steps: {
              type: Type.ARRAY,
              description: "Sequential steps explaining why the correct answer is right.",
              items: { type: Type.STRING }
            },
            wrong_choice_reasons: {
              type: Type.ARRAY,
              description: "Specific reasons why each choice is wrong. Must contain exactly 4 entries. For the correct index, use an empty string \"\".",
              items: { type: Type.STRING },
              minItems: 4,
              maxItems: 4
            }
          },
          required: [
            "question_text",
            "choices",
            "correct_index",
            "explanation_steps",
            "wrong_choice_reasons"
          ]
        }
      }
    },
    required: ["questions"]
  };

  // 3. Construct the prompt contents (multimodal parts array)
  const contents = [];

  // Add text context if present
  let promptText = `Generate a ${numQuestions}-question practice quiz with '${difficulty}' difficulty based on the following materials.`;
  if (notes && notes.trim().length > 0) {
    promptText += `\n\nStudy Notes:\n${notes}`;
  }
  contents.push(promptText);

  // Add inline file data (Image or PDF) if provided
  if (fileBase64 && mimeType) {
    contents.push({
      inlineData: {
        data: fileBase64,
        mimeType: mimeType
      }
    });
  }

  try {
    // 4. Call generateContentStream using gemini-2.5-flash
    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        // Enforce JSON output matching our schema
        responseMimeType: 'application/json',
        responseSchema: quizSchema,
        // Optional tuning
        temperature: 0.4,
      }
    });

    console.log("⚡ Starting quiz stream...\n");

    // 5. Consume the stream chunk by chunk
    for await (const chunk of responseStream) {
      process.stdout.write(chunk.text);
    }

    console.log("\n\n✅ Quiz generation complete.");

  } catch (error) {
    console.error("Error generating quiz stream:", error);
    throw error;
  }
}

// ==========================================
// EXAMPLE USAGE (Uncomment to run directly)
// ==========================================
/*
async function runTest() {
  const sampleNotes = "Photosynthesis occurs in chloroplasts. It requires sunlight, water, and carbon dioxide to produce glucose and oxygen.";
  await streamQuiz(sampleNotes, null, null, 3, "Easy");
}

runTest();
*/