
export interface Macronutrients {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface FoodItem extends Macronutrients {
  name: string;
  grams: number;
}

export interface AnalysisResultData {
  totalMacros: Macronutrients;
  foodItems: FoodItem[];
}

export type Gender = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'very';

export interface UserProfile {
  age: number;
  gender: Gender;
  height: number; // in cm
  weight: number; // in kg
  activityLevel: ActivityLevel;
  dailyCalorieGoal: number;
}