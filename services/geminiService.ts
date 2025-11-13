
import { GoogleGenAI, Type } from '@google/genai';
import { type AnalysisResultData, type FoodItem } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // This is a check for development time. The execution environment is expected to have the API key.
  console.warn("API_KEY environment variable not set. App may not function correctly.");
}

export const analyzeMealImage = async (base64Image: string, mimeType: string): Promise<AnalysisResultData> => {
  if (!API_KEY) {
    throw new Error("API key is not configured. Please set the API_KEY environment variable.");
  }
  
  const ai = new GoogleGenAI({ apiKey: API_KEY });

  const imagePart = {
    inlineData: {
      data: base64Image,
      mimeType: mimeType,
    },
  };

  const textPart = {
    text: `
      Analyze the provided image of a meal. Identify each distinct food item on the plate.
      For each item, estimate its weight in grams.
      Then, provide the nutritional information (calories, protein, carbohydrates, and fat) for that estimated portion.
      
      Your response must be a JSON object.
    `,
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [textPart, imagePart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: 'Name of the food item.' },
              grams: { type: Type.NUMBER, description: 'Estimated weight in grams.' },
              calories: { type: Type.NUMBER, description: 'Estimated calories.' },
              protein: { type: Type.NUMBER, description: 'Estimated protein in grams.' },
              carbs: { type: Type.NUMBER, description: 'Estimated carbohydrates in grams.' },
              fat: { type: Type.NUMBER, description: 'Estimated fat in grams.' },
            },
            required: ['name', 'grams', 'calories', 'protein', 'carbs', 'fat'],
          },
        },
      },
    });

    const jsonString = response.text;
    const foodItems: FoodItem[] = JSON.parse(jsonString);

    if (!Array.isArray(foodItems) || foodItems.length === 0) {
      throw new Error("AI could not identify any food items in the image. Please try a clearer photo.");
    }

    const totalMacros = foodItems.reduce(
      (totals, item) => {
        totals.calories += item.calories || 0;
        totals.protein += item.protein || 0;
        totals.carbs += item.carbs || 0;
        totals.fat += item.fat || 0;
        return totals;
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );

    return { foodItems, totalMacros };
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error && error.message.includes('json')) {
        throw new Error("The AI returned an invalid analysis format. Please try again.");
    }
    throw new Error("Failed to analyze meal. The AI may be busy or the image could not be processed.");
  }
};
