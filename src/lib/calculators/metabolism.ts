import { activityMultipliers } from '../../config/nutrition';
import { UserInput } from '../../types/user';

/**
 * Mifflin–St Jeor 简化公式估算静息能量消耗（REE），保留原 API 名。
 * https://pubmed.ncbi.nlm.nih.gov/2305711/
 */
export const calculateBMR = (input: Pick<UserInput, 'gender' | 'weight' | 'height' | 'age'>): number => {
  const { gender, weight, height, age } = input;
  const base = 10 * weight + 6.25 * height - 5 * age;
  return gender === 'male' ? base + 5 : base - 161;
};

/**
 * 项目预设的活动系数只用于粗估 TDEE。
 */
export const calculateTDEE = (
  bmr: number,
  activityLevel: UserInput['activityLevel']
): number => {
  const multiplier = activityMultipliers[activityLevel];
  return bmr * multiplier;
};
