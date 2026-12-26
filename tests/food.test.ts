import { describe, expect, it } from 'vitest';
import { exchangeFoods, foods, toKcal } from '../src/config/foods';
import { convertCarbToFoodWeight, generateFoodExchangeExamples } from '../src/lib/calculators/foodExchange';

describe('食物成分表', () => {
  it('食物标识唯一，每项均有来源，营养素按 100 g 可食部记录', () => {
    expect(new Set(foods.map(food => food.id)).size).toBe(foods.length);
    for (const food of foods) {
      expect(food.source).toBeTruthy();
      expect(new URL(food.sourceUrl).protocol).toBe('https:');
      expect(food.energyKj).toBeGreaterThan(0);
      expect(Math.min(food.carbs, food.protein, food.fat)).toBeGreaterThanOrEqual(0);
      expect(food.carbs + food.protein + food.fat).toBeLessThanOrEqual(100);
    }
  });

  it('换算保留精度，使用不同来源的能量单位', () => {
    expect(toKcal(418.4)).toBeCloseTo(100, 10);
    expect(toKcal(exchangeFoods.rice.energyKj)).toBeCloseTo(117.829828, 6);
    const drumstick = foods.find(food => food.id === 'drumstick')!;
    expect(toKcal(drumstick.energyKj)).toBeCloseTo(148, 10);
  });

  it('区分生米和熟米饭', () => {
    expect(foods.find(food => food.id === 'rawRice')?.carbs).toBe(77.9);
    expect(exchangeFoods.rice.carbs).toBe(25.9);
  });
});

describe('等量碳水换算', () => {
  it('换算的 3 项食物与查询页使用同一条记录', () => {
    const examples = generateFoodExchangeExamples(50);
    expect(examples.riceGrams).toBeCloseTo(193.05);
    expect(examples.mantouGrams).toBeCloseTo(106.38);
    expect(examples.pumpkinGrams).toBeCloseTo(943.40);
    for (const food of Object.values(exchangeFoods)) {
      expect(foods).toContain(food);
      const grams = examples[`${food.id}Grams` as keyof typeof examples];
      expect(grams * food.carbs / 100).toBeCloseTo(50, 10);
    }
  });

  it('零目标可以换算，非法值和无碳水的食物不能换算', () => {
    expect(convertCarbToFoodWeight(0, 25.9)).toBe(0);
    for (const density of [0, -1, 101, NaN, Infinity]) {
      expect(() => convertCarbToFoodWeight(50, density)).toThrow(RangeError);
    }
    for (const grams of [-1, NaN, Infinity]) {
      expect(() => convertCarbToFoodWeight(grams, 25.9)).toThrow(RangeError);
    }
  });
});
