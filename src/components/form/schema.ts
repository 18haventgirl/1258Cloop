import { z } from 'zod';

const numberInRange = (min: number, max: number, message: string) =>
  z.number({ invalid_type_error: message, required_error: message }).min(min, message).max(max, message);

// 已保存的值必须是数值，只有来自表单的十进制字符串可以转换。
export const storedInputSchema = z.object({
  gender: z.enum(['male', 'female']),
  age: numberInRange(18, 80, '请输入 18–80 岁的年龄').int('年龄须为整数'),
  height: numberInRange(120, 230, '请输入 120–230 cm 的身高'),
  weight: numberInRange(30, 250, '请输入 30–250 kg 的体重'),
  activityLevel: z.enum(['sedentary', 'light', 'moderate', 'high', 'very_high']),
  trainingLevel: z.enum(['none', 'beginner', 'intermediate', 'advanced']),
  bodyType: z.enum(['endomorph', 'mesomorph', 'ectomorph']),
  fatFactor: numberInRange(0.5, 1.5, '请输入 0.5–1.5 g/kg 的脂肪系数'),
  goal: z.literal('fat_loss').optional()
});

const fromForm = (field: z.ZodNumber) =>
  z.preprocess(
    (value) => typeof value === 'string' && /^(?:\d+|\d*\.\d+)$/.test(value.trim())
      ? Number(value)
      : value,
    field
  );

export const calculatorSchema = storedInputSchema.extend({
  age: fromForm(storedInputSchema.shape.age),
  height: fromForm(storedInputSchema.shape.height),
  weight: fromForm(storedInputSchema.shape.weight),
  fatFactor: fromForm(storedInputSchema.shape.fatFactor)
});

export type CalculatorFormValues = z.infer<typeof calculatorSchema>;
