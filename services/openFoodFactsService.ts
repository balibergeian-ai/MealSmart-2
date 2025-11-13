import { type AnalysisResultData, type FoodItem } from '../types';

const API_URL = 'https://world.openfoodfacts.org/api/v2/product/';

interface OpenFoodFactsResponse {
  status: number;
  product?: {
    product_name: string;
    nutriments: {
      'energy-kcal_100g'?: number;
      proteins_100g?: number;
      carbohydrates_100g?: number;
      fat_100g?: number;
    };
    serving_quantity?: number;
  };
}

export const fetchFoodDataByBarcode = async (barcode: string): Promise<AnalysisResultData> => {
  try {
    const response = await fetch(`${API_URL}${barcode}.json`);
    if (!response.ok) {
      throw new Error(`Network error while fetching product data.`);
    }
    const data: OpenFoodFactsResponse = await response.json();

    if (data.status === 0 || !data.product) {
      throw new Error(`Product with barcode ${barcode} not found in the Open Food Facts database.`);
    }

    const { product } = data;
    const nutriments = product.nutriments || {};

    const servingGrams = product.serving_quantity || 100;
    const scale = servingGrams / 100.0;

    const calories = (nutriments['energy-kcal_100g'] || 0) * scale;
    const protein = (nutriments.proteins_100g || 0) * scale;
    const carbs = (nutriments.carbohydrates_100g || 0) * scale;
    const fat = (nutriments.fat_100g || 0) * scale;

    if (calories === 0 && protein === 0 && carbs === 0 && fat === 0) {
        throw new Error("Complete nutritional information is not available for this product.");
    }

    const foodItem: FoodItem = {
      name: product.product_name || 'Unknown Product',
      grams: servingGrams,
      calories,
      protein,
      carbs,
      fat,
    };

    return {
      foodItems: [foodItem],
      totalMacros: { ...foodItem },
    };
  } catch (error) {
    console.error("Error fetching data from Open Food Facts:", error);
    if (error instanceof Error) {
        throw error;
    }
    throw new Error("An unknown error occurred while fetching product data.");
  }
};
