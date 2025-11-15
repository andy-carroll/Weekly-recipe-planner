export interface Meal {
  name: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  cookingTime: number;
  imageUrl?: string;
}

export interface DailyPlan {
  day: string;
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
}

export interface PlannerPrefs {
  time: string;
  diet: string;
  budget: number;
  people: number;
}