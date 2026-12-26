import { z } from 'zod';
import { storedInputSchema } from '../../components/form/schema';
import { PlanResult } from '../../types/result';
import { UserInput } from '../../types/user';
import { generatePlan } from '../strategies/defaultStrategy';

const STORAGE_KEY = 'kings-carb-cycle';

export interface StoredState {
  input: UserInput | null;
  result: PlanResult | null;
}

export const isUserInput = (value: unknown): value is UserInput =>
  storedInputSchema.safeParse(value).success;

const amount = z.number().finite().nonnegative();
const day = z.object({ carbs: amount, protein: amount, fat: amount, calories: amount });
const resultSchema: z.ZodType<PlanResult> = z.object({
  bmr: amount,
  tdee: amount,
  weeklyCalories: amount,
  averageCalories: amount,
  energyBalance: z.number().finite(),
  dailyBaseCarbs: amount,
  dailyBaseFat: amount,
  dailyProtein: amount,
  weeklyCarbs: amount,
  weeklyFat: amount,
  weeklyProtein: amount,
  highDay: day,
  mediumDay: day,
  lowDay: day,
  notes: z.array(z.string()),
  warnings: z.array(z.string()),
  foodExchangeExamples: z.object({ riceGrams: amount, mantouGrams: amount, pumpkinGrams: amount })
});

export const isPlanResult = (value: unknown): value is PlanResult =>
  resultSchema.safeParse(value).success;

export const loadStoredState = (): StoredState => {
  const empty = { input: null, result: null };
  if (typeof window === 'undefined') return empty;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    // 旧版同时保存输入和结果。每次从有效输入重算，避免展示过期或不匹配的数据。
    const parsed = storedInputSchema.safeParse(JSON.parse(raw)?.input);
    if (!parsed.success) return empty;
    return { input: parsed.data, result: generatePlan(parsed.data) };
  } catch {
    return empty;
  }
};

export const saveStoredState = ({ input }: StoredState): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    if (input === null) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      const parsed = storedInputSchema.safeParse(input);
      if (!parsed.success) return false;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ input: parsed.data }));
    }
    return true;
  } catch {
    return false;
  }
};
