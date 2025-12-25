
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeDocument = async (base64Image: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          parts: [
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: base64Image.split(',')[1] || base64Image
              }
            },
            {
              text: "Analyze this document image. Provide a short summary and identify if there are clear areas designated for a signature. If you find signature areas, describe where they are located in relative terms (e.g., bottom right). Return the result as JSON."
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            suggestedAreas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  x: { type: Type.NUMBER },
                  y: { type: Type.NUMBER },
                  label: { type: Type.STRING }
                },
                required: ["x", "y", "label"]
              }
            },
            isLegalDoc: { type: Type.BOOLEAN }
          },
          required: ["summary", "suggestedAreas", "isLegalDoc"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      summary: "Could not analyze document fully. Please proceed manually.",
      suggestedAreas: [],
      isLegalDoc: false
    };
  }
};
