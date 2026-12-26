import { describe, it, expect } from 'vitest';
import { calculateBMR, calculateTDEE } from '../src/lib/calculators/metabolism';
import {
  calculateDailyBaseCarbs,
  calculateDailyBaseFat,
  calculateDailyProtein,
  calculateWeeklyMacros,
  calculateCarbCycleDays,
  calculateDayCalories
} from '../src/lib/calculators/carbCycle';
import { convertCarbToFoodWeight } from '../src/lib/calculators/foodExchange';
import { generatePlan } from '../src/lib/strategies/defaultStrategy';
import { UserInput } from '../src/types/user';

const closeTo = (value: number) => ({
  expect: (result: number) => expect(result).toBeCloseTo(value, 2)
});

describe('BMR 计算', () => {
  it('男性样例', () => {
    const bmr = calculateBMR({ gender: 'male', age: 30, height: 175, weight: 70 });
    closeTo(1648.75).expect(bmr);
  });

  it('女性样例', () => {
    const bmr = calculateBMR({ gender: 'female', age: 28, height: 165, weight: 55 });
    closeTo(1280.25).expect(bmr);
  });
});

describe('TDEE 计算', () => {
  it('不同活动水平', () => {
    const bmr = 1600;
    closeTo(1920).expect(calculateTDEE(bmr, 'sedentary'));
    closeTo(2200).expect(calculateTDEE(bmr, 'light'));
    closeTo(2480).expect(calculateTDEE(bmr, 'moderate'));
    closeTo(2760).expect(calculateTDEE(bmr, 'high'));
    closeTo(3040).expect(calculateTDEE(bmr, 'very_high'));
  });
});

describe('每日基础碳水', () => {
  it('系数 2.0 g/kg', () => {
    closeTo(140).expect(calculateDailyBaseCarbs(70, 'endomorph'));
  });

  it('系数 2.5 g/kg', () => {
    closeTo(175).expect(calculateDailyBaseCarbs(70, 'mesomorph'));
  });

  it('系数 3.0 g/kg', () => {
    closeTo(210).expect(calculateDailyBaseCarbs(70, 'ectomorph'));
  });
});

describe('每日基础脂肪', () => {
  it('按输入系数计算', () => {
    closeTo(70).expect(calculateDailyBaseFat(70, 1.0));
    closeTo(56).expect(calculateDailyBaseFat(70, 0.8));
  });
});

describe('每日固定蛋白质', () => {
  it('无基础', () => {
    closeTo(56).expect(calculateDailyProtein(70, 'none'));
  });

  it('新手', () => {
    closeTo(70).expect(calculateDailyProtein(70, 'beginner'));
  });

  it('中级', () => {
    closeTo(84).expect(calculateDailyProtein(70, 'intermediate'));
  });

  it('高级', () => {
    closeTo(105).expect(calculateDailyProtein(70, 'advanced'));
  });
});

describe('每周宏量总数', () => {
  it('weeklyCarbs/weeklyFat/weeklyProtein', () => {
    const weekly = calculateWeeklyMacros(175, 70, 84);
    closeTo(1225).expect(weekly.weeklyCarbs);
    closeTo(490).expect(weekly.weeklyFat);
    closeTo(588).expect(weekly.weeklyProtein);
  });
});

describe('高中低碳日分配', () => {
  it('分配正确', () => {
    const { highDay, mediumDay, lowDay } = calculateCarbCycleDays(1225, 490, 84);
    expect(highDay.carbs).toBeGreaterThan(mediumDay.carbs);
    expect(mediumDay.carbs).toBeGreaterThan(lowDay.carbs);

    expect(lowDay.fat).toBeGreaterThan(mediumDay.fat);
    expect(mediumDay.fat).toBeGreaterThan(highDay.fat);

    closeTo(highDay.protein).expect(mediumDay.protein);
    closeTo(highDay.protein).expect(lowDay.protein);

    closeTo(1225).expect(highDay.carbs * 2 + mediumDay.carbs * 3 + lowDay.carbs * 2);
    closeTo(490).expect(highDay.fat * 2 + mediumDay.fat * 3 + lowDay.fat * 2);
  });
});

describe('热量计算', () => {
  it('calories = carbs * 4 + protein * 4 + fat * 9', () => {
    const day = { carbs: 200, protein: 120, fat: 60, calories: 0 };
    closeTo(200 * 4 + 120 * 4 + 60 * 9).expect(calculateDayCalories(day));
  });
});

describe('食物换算', () => {
  it('每 100 g 含碳水 25 g 的食物，提供 50 g 碳水需要 200 g', () => {
    closeTo(200).expect(convertCarbToFoodWeight(50, 25));
  });
});

describe('边界值测试', () => {
  it('极低体重', () => {
    closeTo(75).expect(calculateDailyBaseCarbs(30, 'mesomorph'));
  });

  it('极高体重', () => {
    closeTo(625).expect(calculateDailyBaseCarbs(250, 'mesomorph'));
  });

  it('最小年龄', () => {
    const bmr = calculateBMR({ gender: 'male', age: 18, height: 140, weight: 35 });
    expect(bmr).toBeGreaterThan(0);
  });

  it('最大年龄', () => {
    const bmr = calculateBMR({ gender: 'female', age: 80, height: 160, weight: 50 });
    expect(bmr).toBeGreaterThan(0);
  });
});

const adult: UserInput = {
  gender: 'male', age: 30, weight: 70, height: 175, activityLevel: 'moderate',
  trainingLevel: 'intermediate', bodyType: 'mesomorph', fatFactor: 1
};

describe('完整计划', () => {
  it('与按 2/3/2 天加权的手算样例一致', () => {
    const plan = generatePlan(adult);
    expect(plan.highDay).toEqual({ carbs: 306.25, fat: 36.75, protein: 84, calories: 1891.75 });
    expect(plan.mediumDay.carbs).toBeCloseTo(142.91666667, 6);
    expect(plan.mediumDay.fat).toBeCloseTo(57.16666667, 6);
    expect(plan.mediumDay.calories).toBeCloseTo(1422.16666667, 6);
    expect(plan.lowDay).toEqual({ carbs: 91.875, fat: 122.5, protein: 84, calories: 1806 });
    expect(plan.weeklyCalories).toBe(11662);
    expect(plan.averageCalories).toBe(1666);
    expect(plan.tdee).toBeCloseTo(2555.5625, 6);
    expect(plan.energyBalance).toBeCloseTo(-889.5625, 6);
    expect(plan.warnings).toEqual([]);
  });

  it.each([30, 55.4, 83.7, 250])('体重 %s kg 的周分配无舍入损失', (weight) => {
    const plan = generatePlan({ ...adult, weight, fatFactor: 0.9 });
    const sumWeek = (key: keyof typeof plan.highDay) =>
      plan.highDay[key] * 2 + plan.mediumDay[key] * 3 + plan.lowDay[key] * 2;
    expect(sumWeek('carbs')).toBeCloseTo(plan.weeklyCarbs, 8);
    expect(sumWeek('protein')).toBeCloseTo(plan.weeklyProtein, 8);
    expect(sumWeek('fat')).toBeCloseTo(plan.weeklyFat, 8);
    expect(sumWeek('calories')).toBeCloseTo(plan.weeklyCalories, 8);
    expect(plan.averageCalories).toBeCloseTo(weight * (10 + 4.8 + 8.1), 8);
  });

  it('改变活动水平仅改变消耗和差额，摄入量保持一致', () => {
    const active = generatePlan({ ...adult, activityLevel: 'very_high' });
    const light = generatePlan({ ...adult, activityLevel: 'light' });
    expect(active.averageCalories).toBe(light.averageCalories);
    expect(active.energyBalance).toBeLessThan(light.energyBalance);
  });

  it('持平与盈余都不应称为热量缺口', () => {
    const input: UserInput = {
      ...adult, weight: 60, height: 160, age: 51, activityLevel: 'sedentary',
      trainingLevel: 'advanced', bodyType: 'ectomorph'
    };
    const balanced = generatePlan(input);
    const surplus = generatePlan({ ...input, fatFactor: 1.5 });
    expect(balanced.energyBalance).toBe(0);
    expect(surplus.energyBalance).toBe(270);
    expect(balanced.warnings.join()).toContain('没有热量缺口');
    expect(surplus.warnings.join()).toContain('没有热量缺口');
  });

  it('按最低单日而非日均值提示低摄入，并标明年龄外推', () => {
    const plan = generatePlan({ ...adult, age: 18, weight: 46 });
    expect(plan.averageCalories).toBeGreaterThan(1000);
    expect(plan.mediumDay.calories).toBeLessThan(1000);
    expect(plan.warnings.join()).toContain('中碳日的摄入量低于 1,000 kcal');
    expect(plan.warnings.join()).toContain('19–78');
  });

  it('小数运算产生的浮点尾差不应被误判为缺口', () => {
    const plan = generatePlan({
      ...adult, gender: 'female', weight: 42, height: 148, age: 31,
      activityLevel: 'sedentary', bodyType: 'ectomorph', fatFactor: 1.4
    });
    expect(plan.averageCalories).toBeCloseTo(1234.8, 8);
    expect(plan.tdee).toBeCloseTo(1234.8, 8);
    expect(plan.energyBalance).toBe(0);
    expect(plan.warnings.join()).toContain('没有热量缺口');
  });

  it('日均摄入低于估算静息消耗时给出复核提醒', () => {
    const plan = generatePlan({ ...adult, fatFactor: 0.8 });
    expect(plan.averageCalories).toBeLessThan(plan.bmr);
    expect(plan.warnings.join()).toContain('静息能量消耗');
  });
});
