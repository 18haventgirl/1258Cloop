export interface MacroDay {
  carbs: number;
  protein: number;
  fat: number;
  calories: number;
}

export interface FoodExchangeExamples {
  riceGrams: number;
  mantouGrams: number;
  pumpkinGrams: number;
}

export interface PlanResult {
  /** Mifflin–St Jeor 静息能量消耗估算值，沿用旧版字段名。 */
  bmr: number;
  tdee: number;
  weeklyCalories: number;
  averageCalories: number;
  /** 日均摄入减去估算日消耗（kcal/天），负数表示估算缺口。 */
  energyBalance: number;
  dailyBaseCarbs: number;
  dailyBaseFat: number;
  dailyProtein: number;
  weeklyCarbs: number;
  weeklyFat: number;
  weeklyProtein: number;
  highDay: MacroDay;
  mediumDay: MacroDay;
  lowDay: MacroDay;
  notes: string[];
  warnings: string[];
  foodExchangeExamples: FoodExchangeExamples;
}
