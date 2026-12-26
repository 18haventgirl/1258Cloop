import {
  carbFactorsByBodyType,
  kcalPerMacro,
  proteinFactorsByTrainingLevel,
  weeklyCarbRatios,
  weeklyDayCounts,
  weeklyFatRatios
} from '../../config/nutrition';
import { UserInput } from '../../types/user';
import { MacroDay, PlanResult } from '../../types/result';
import { calculateBMR, calculateTDEE } from './metabolism';

const daysPerWeek = weeklyDayCounts.high + weeklyDayCounts.medium + weeklyDayCounts.low;

// 排除小数乘除产生的浮点尾差，避免把实际持平的热量标为缺口。
const calorieDifference = (intake: number, reference: number) => {
  const difference = intake - reference;
  return Math.abs(difference) < 1e-9 ? 0 : difference;
};

/**
 * 每日基础碳水（克）
 */
export const calculateDailyBaseCarbs = (weight: number, bodyType: UserInput['bodyType']): number => {
  return weight * carbFactorsByBodyType[bodyType];
};

/**
 * 每日基础脂肪（克）
 */
export const calculateDailyBaseFat = (weight: number, fatFactor: number): number => {
  return weight * fatFactor;
};

/**
 * 每日固定蛋白质（克）
 */
export const calculateDailyProtein = (
  weight: number,
  trainingLevel: UserInput['trainingLevel']
): number => {
  return weight * proteinFactorsByTrainingLevel[trainingLevel];
};

export const calculateWeeklyMacros = (
  dailyCarbsBase: number,
  dailyFatBase: number,
  dailyProtein: number
) => {
  return {
    weeklyCarbs: dailyCarbsBase * daysPerWeek,
    weeklyFat: dailyFatBase * daysPerWeek,
    weeklyProtein: dailyProtein * daysPerWeek
  };
};

export const calculateDayCalories = (day: MacroDay | Omit<MacroDay, 'calories'>): number => {
  return day.carbs * kcalPerMacro.carbs + day.protein * kcalPerMacro.protein + day.fat * kcalPerMacro.fat;
};

export const calculateCarbCycleDays = (
  weeklyCarbs: number,
  weeklyFat: number,
  dailyProtein: number
) => {
  const dayFor = (type: keyof typeof weeklyDayCounts): MacroDay => {
    const macros = {
      carbs: (weeklyCarbs * weeklyCarbRatios[type]) / weeklyDayCounts[type],
      fat: (weeklyFat * weeklyFatRatios[type]) / weeklyDayCounts[type],
      protein: dailyProtein
    };
    return { ...macros, calories: calculateDayCalories(macros) };
  };

  return {
    highDay: dayFor('high'),
    mediumDay: dayFor('medium'),
    lowDay: dayFor('low')
  };
};

export const generateCarbCyclePlan = (input: UserInput): Omit<PlanResult, 'foodExchangeExamples'> => {
  const bmr = calculateBMR(input);
  const tdee = calculateTDEE(bmr, input.activityLevel);

  const dailyBaseCarbs = calculateDailyBaseCarbs(input.weight, input.bodyType);
  const dailyBaseFat = calculateDailyBaseFat(input.weight, input.fatFactor);
  const dailyProtein = calculateDailyProtein(input.weight, input.trainingLevel);

  const { weeklyCarbs, weeklyFat, weeklyProtein } = calculateWeeklyMacros(
    dailyBaseCarbs,
    dailyBaseFat,
    dailyProtein
  );

  const { highDay, mediumDay, lowDay } = calculateCarbCycleDays(
    weeklyCarbs,
    weeklyFat,
    dailyProtein
  );

  // 按周总量计算，避免把三类日简单平均或累计显示值的舍入误差。
  const weeklyCalories = calculateDayCalories({
    carbs: weeklyCarbs,
    fat: weeklyFat,
    protein: weeklyProtein
  });
  const averageCalories = weeklyCalories / daysPerWeek;
  const energyBalance = calorieDifference(averageCalories, tdee);

  const warnings: string[] = [];
  // 参照 NIDDK 规划器的低摄入提醒，1000 kcal 不是个人的安全摄入目标。
  // https://www.niddk.nih.gov/bwp
  const lowIntakeDays = Object.entries({ 高碳日: highDay, 中碳日: mediumDay, 低碳日: lowDay })
    .filter(([, day]) => calorieDifference(day.calories, 1000) < 0)
    .map(([name]) => name);
  if (lowIntakeDays.length) {
    warnings.push(
      `${lowIntakeDays.join('、')}的摄入量低于 1,000 kcal，可能难以满足营养需求。请勿直接照此进食，建议咨询医生或注册营养师。`
    );
  } else if (calorieDifference(averageCalories, bmr) < 0) {
    warnings.push('日均摄入低于估算的静息能量消耗。请复核输入，并与专业人士确认摄入量。');
  }
  if (energyBalance >= 0) {
    warnings.push('日均摄入达到或超过估算的每日总消耗，按此估算没有热量缺口。');
  }
  if (input.age < 19 || input.age > 78) {
    warnings.push('你的年龄超出该静息代谢公式原研究的 19–78 岁范围，估算结果需谨慎解读。');
  }

  return {
    bmr,
    tdee,
    weeklyCalories,
    averageCalories,
    energyBalance,
    dailyBaseCarbs,
    dailyBaseFat,
    dailyProtein,
    weeklyCarbs,
    weeklyFat,
    weeklyProtein,
    highDay,
    mediumDay,
    lowDay,
    notes: [
      '本模板按体重和所选系数计算，碳水与脂肪反向分配，蛋白质每天相同。',
      '每日热量可能不同。活动系数仅用于估算消耗，不会自动调整摄入量。',
      '估算结果仅供参考，不能代替个体化营养建议。'
    ],
    warnings
  };
};
