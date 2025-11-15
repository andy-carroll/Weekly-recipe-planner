
import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { DailyPlan, Meal, PlannerPrefs } from '../types';
import { DAYS_OF_WEEK } from '../constants';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const mealSchema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: 'Name of the meal.' },
    description: { type: Type.STRING, description: 'A short, enticing description of the meal.' },
    cookingTime: { type: Type.NUMBER, description: 'Estimated total cooking time in minutes.'},
    ingredients: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: 'A list of ingredients required for the recipe, with quantities adjusted for the number of people.'
    },
    instructions: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: 'A list of step-by-step instructions to prepare the meal. Each step is a separate string in the array.'
    }
  },
  required: ['name', 'description', 'cookingTime', 'ingredients', 'instructions'],
};


const mealPlanSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      day: {
        type: Type.STRING,
        description: `Day of the week, one of: ${DAYS_OF_WEEK.join(', ')}.`,
      },
      breakfast: mealSchema,
      lunch: mealSchema,
      dinner: mealSchema,
    },
    required: ['day', 'breakfast', 'lunch', 'dinner'],
  },
};

export const generateMealPlan = async (
  prefs: PlannerPrefs
): Promise<DailyPlan[]> => {
  const { time, diet, budget, people } = prefs;
  const dietRequirement = diet.trim() ? `following these dietary needs: ${diet}` : 'with no specific dietary restrictions';
  const personText = people > 1 ? 'people' : 'person';
  const prompt = `
    Create a complete 7-day meal plan for ${people} ${personText} with a weekly budget of £${budget} (GBP).
    Each meal must take less than ${time} minutes to prepare.
    The plan must cover breakfast, lunch, and dinner for each day of the week.
    The ingredient quantities in each recipe must be adjusted to serve ${people} ${personText}.
    
    For each meal, provide:
    1. A unique and interesting name.
    2. A short, enticing description.
    3. An estimated total cooking time in minutes.
    4. A list of ingredients with appropriate quantities.
    5. A list of step-by-step preparation instructions, where each step is an item in an array.
    
    ${dietRequirement}.
    The recipes should be simple, tasty, and budget-friendly.
    Do not repeat meals.
    The output must be a JSON array of 7 objects, one for each day of the week, starting with Monday.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: mealPlanSchema,
      },
    });

    const jsonText = response.text.trim();
    const mealPlan = JSON.parse(jsonText);
    
    if (!Array.isArray(mealPlan) || mealPlan.length === 0) {
        throw new Error("Invalid meal plan format received from API.");
    }

    return mealPlan as DailyPlan[];
    
  } catch (error) {
    console.error("Error generating meal plan:", error);
    throw new Error("Failed to generate meal plan from Gemini API.");
  }
};


export const generateSingleMeal = async (
    prefs: PlannerPrefs,
    existingMealNames: string[],
    mealType: 'breakfast' | 'lunch' | 'dinner'
): Promise<Meal> => {
  const { time, diet, budget, people } = prefs;
  const dietRequirement = diet.trim() ? `following these dietary needs: ${diet}` : 'with no specific dietary restrictions';
  const personText = people > 1 ? 'people' : 'person';
  const prompt = `
    Generate a single ${mealType} recipe for ${people} ${personText}.
    The meal must take less than ${time} minutes to prepare.
    The ingredient quantities in the recipe must be adjusted to serve ${people} ${personText}.
    
    The recipe must be different from the following existing meals: ${existingMealNames.join(', ')}.
    
    For the meal, provide:
    1. A unique and interesting name.
    2. A short, enticing description.
    3. An estimated total cooking time in minutes.
    4. A list of ingredients with appropriate quantities.
    5. A list of step-by-step preparation instructions, where each step is an item in an array.
    
    ${dietRequirement}.
    The recipe should be simple, tasty, and budget-friendly, suitable for a weekly meal plan with a total budget of £${budget}.
    The output must be a single JSON object.
  `;

  try {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: mealSchema,
        },
      });
  
      const jsonText = response.text.trim();
      const newMeal = JSON.parse(jsonText);

      return newMeal as Meal;

  } catch (error) {
    console.error("Error generating single meal:", error);
    throw new Error("Failed to generate single meal from Gemini API.");
  }
};

export const generateRecipeImage = async (mealName: string, mealDescription: string): Promise<string> => {
  const prompt = `A delicious, vibrant, high-quality photo of "${mealName}". A beautifully plated dish, looking very appetizing. ${mealDescription}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64ImageBytes: string = part.inlineData.data;
        return `data:image/png;base64,${base64ImageBytes}`;
      }
    }
    throw new Error('No image data found in the response.');

  } catch (error) {
    console.error("Error generating recipe image:", error);
    throw new Error("Failed to generate recipe image from Gemini API.");
  }
};