import { describe, expect, it } from 'vitest';
import { getSampleOutput, sampleInput } from '../src/lib/strategies/example';
import { generatePlan } from '../src/lib/strategies/defaultStrategy';
import { balance, days, dayTypes, planExport, planSummary } from '../src/lib/planView';
import { formatNumber } from '../src/lib/utils/format';
import { weeklyDayCounts } from '../src/config/nutrition';

describe('计划展示与导出', () => {
  it('每周日历与营养计算的天数及总量相符', () => {
    const result = getSampleOutput();
    const data = planExport(result, true);
    expect(data.example).toBe(true);
    expect(data.schedule).toHaveLength(7);
    expect(new Set(data.schedule.map(d => d.weekday)).size).toBe(7);
    for (const type of dayTypes) {
      expect(days.filter(day => day === type)).toHaveLength(weeklyDayCounts[type]);
      const day = data.schedule.find(day => day.type === type)!;
      expect(data.foodExchangeByDay[type].riceGrams * 0.259).toBeCloseTo(day.carbs, 8);
    }
    expect(data.schedule.reduce((n, d) => n + d.calories, 0)).toBeCloseTo(result.weeklyCalories, 8);
    expect(data.schedule.reduce((n, d) => n + d.fat, 0)).toBeCloseTo(result.weeklyFat, 8);
    expect(data.schedule.reduce((n, d) => n + d.carbs, 0)).toBeCloseTo(result.weeklyCarbs, 8);
  });

  it('复制保留日历、实际差值和低摄入提醒，区分示例', () => {
    const result = generatePlan({ ...sampleInput, weight: 33 });
    expect(result.warnings.length).toBeGreaterThan(0);
    const summary = planSummary(result, false);
    expect(summary).toContain('我的计划');
    expect(summary).toContain('周三低碳');
    for (const item of result.warnings) expect(summary).toContain(item);
    expect(summary).toContain(balance(result.energyBalance));
    expect(planSummary(getSampleOutput(), true)).toContain('示例计划');
  });

  it('舍入到一位小数并显示正确的能量差额方向', () => {
    expect(formatNumber(2.55)).toBe('2.6');
    expect(balance(0)).toBe('0');
    expect(balance(-0.02)).toBe('≈ 0');
    expect(balance(500)).toBe('+500');
    expect(balance(-889.5625)).toBe('−889.6');
  });
});
