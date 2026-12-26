import { foodCarbDensityPer100g } from '../../config/nutrition';
import { FoodExchangeExamples } from '../../types/result';

/**
 * 按每 100 克可食部的碳水含量换算重量，同一目标的各份食物互为替代。
 */
export const convertCarbToFoodWeight = (carbGrams: number, carbPer100g: number): number => {
  if (!Number.isFinite(carbGrams) || carbGrams < 0) {
    throw new RangeError('碳水克数必须是非负数');
  }
  if (!Number.isFinite(carbPer100g) || carbPer100g <= 0 || carbPer100g > 100) {
    throw new RangeError('每 100 g 食物的碳水含量需大于 0 g 且不超过 100 g');
  }
  return (carbGrams / carbPer100g) * 100;
};

export const generateFoodExchangeExamples = (carbGrams: number): FoodExchangeExamples => {
  return {
    riceGrams: convertCarbToFoodWeight(carbGrams, foodCarbDensityPer100g.rice),
    mantouGrams: convertCarbToFoodWeight(carbGrams, foodCarbDensityPer100g.mantou),
    pumpkinGrams: convertCarbToFoodWeight(carbGrams, foodCarbDensityPer100g.pumpkin)
  };
};
