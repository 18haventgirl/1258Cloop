import { PlanResult } from '../types/result';
import { generateFoodExchangeExamples } from './calculators/foodExchange';
import { weeklyDayCounts } from '../config/nutrition';
import { formatNumber } from './utils/format';

export const dayTypes = ['high', 'medium', 'low'] as const;
export type DayType = typeof dayTypes[number];
export const names = { high: '高碳', medium: '中碳', low: '低碳' };
export const days: DayType[] = ['high', 'medium', 'low', 'high', 'medium', 'medium', 'low'];
export const weekdays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
export const dayData = (result: PlanResult) => ({
  high: result.highDay, medium: result.mediumDay, low: result.lowDay
});
export const macros = [['carbs', '碳水'], ['protein', '蛋白质'], ['fat', '脂肪']] as const;

export function balance(value: number) {
  if (value === 0) return '0';
  const magnitude = Math.abs(value);
  if (magnitude < 0.05) return '≈ 0';
  return (value < 0 ? '−' : '+') + formatNumber(magnitude);
}

export function planSummary(result: PlanResult, example: boolean) {
  const data = dayData(result);
  return [
    '1258 碳循环 · ' + (example ? '示例计划' : '我的计划'),
    '静息能量消耗估算 ' + formatNumber(result.bmr) + ' kcal/天',
    '每日总消耗估算 ' + formatNumber(result.tdee) + ' kcal/天',
    '日均摄入 ' + formatNumber(result.averageCalories) + ' kcal，摄入减消耗 ' + balance(result.energyBalance) + ' kcal/天',
    '全周摄入 ' + formatNumber(result.weeklyCalories) + ' kcal',
    days.map((type, i) => weekdays[i] + names[type]).join(' · '),
    ...dayTypes.map(type => [
      names[type] + '日（' + weeklyDayCounts[type] + ' 天）',
      ...macros.map(([key, name]) => name + ' ' + formatNumber(data[type][key]) + ' g'),
      formatNumber(data[type].calories) + ' kcal'
    ].join('  ')),
    ...result.warnings,
    ...result.notes
  ].join('\n');
}

export function planExport(result: PlanResult, example: boolean) {
  return {
    ...result,
    example,
    units: { energy: 'kcal', macronutrients: 'g', foodWeight: 'g' },
    schedule: days.map((type, i) => ({ weekday: weekdays[i], type, ...dayData(result)[type] })),
    foodExchangeByDay: {
      high: result.foodExchangeExamples,
      medium: generateFoodExchangeExamples(result.mediumDay.carbs),
      low: generateFoodExchangeExamples(result.lowDay.carbs)
    }
  };
}
