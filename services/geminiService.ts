import { GoogleGenAI, Type, SchemaType } from "@google/genai";
import { LevelTheme, Difficulty } from "../types";

// Fallback themes if API fails or key is missing
const FALLBACK_THEMES: Record<string, LevelTheme> = {
  default: {
    title: "Happy Garden",
    description: "A peaceful journey through nature's patterns.",
    colors: [
      { hex: "#FF0040", name: "Cherry Pop" },
      { hex: "#FFD700", name: "Sunny Mango" },
      { hex: "#DAA520", name: "Goldenrod" },
      { hex: "#32CD32", name: "Fresh Lime" },
      { hex: "#006400", name: "Evergreen" },
      { hex: "#9D4EDD", name: "Lavender" },
      { hex: "#FF9F1C", name: "Orange" },
      { hex: "#2EC4B6", name: "Teal" },
      { hex: "#E71D36", name: "Ruby" } // 9 colors
    ]
  }
};

let genAI: GoogleGenAI | null = null;
try {
  // Safe initialization
  if (process.env.API_KEY) {
    genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
} catch (e) {
  console.warn("GenAI not initialized", e);
}

export const generateLevelTheme = async (levelId: number, difficulty: Difficulty): Promise<LevelTheme> => {
  if (!genAI) return FALLBACK_THEMES.default;

  try {
    const prompt = `Generate a color palette and theme for a coloring book level. 
    Level: ${levelId}, Difficulty: ${difficulty}.
    I need: 
    1. A creative 2-3 word Title (e.g., "Cosmic Dance", "Forest Whisper").
    2. A 1 sentence inspirational description.
    3. An array of exactly 9 harmonious colors with hex codes and creative names.
    Ensure colors are high contrast against each other for clear visibility.
    `;

    const response = await genAI.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            colors: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  hex: { type: Type.STRING },
                  name: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text) as LevelTheme;
      // Safety check to ensure we have colors even if model hallucinates slightly count
      if (!data.colors || data.colors.length === 0) return FALLBACK_THEMES.default;
      return data;
    }
    return FALLBACK_THEMES.default;

  } catch (error) {
    console.error("Gemini Generation Error:", error);
    return FALLBACK_THEMES.default;
  }
};