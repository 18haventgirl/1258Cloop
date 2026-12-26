import { afterEach, describe, expect, it, vi } from 'vitest';
import { calculatorSchema } from '../src/components/form/schema';
import { generatePlan } from '../src/lib/strategies/defaultStrategy';
import { sampleInput } from '../src/lib/strategies/example';
import { isPlanResult, isUserInput, loadStoredState, saveStoredState } from '../src/lib/utils/storage';
import { usePlanStore } from '../src/store/usePlanStore';

describe('表单输入', () => {
  it('数值字符串按十进制处理，允许边界值和小数身高体重', () => {
    const parsed = calculatorSchema.parse({
      ...sampleInput, age: '18', height: '176.5', weight: '70.1', fatFactor: '.5'
    });
    expect(parsed).toMatchObject({ age: 18, height: 176.5, weight: 70.1, fatFactor: 0.5 });
    expect(calculatorSchema.safeParse({ ...sampleInput, age: 80, fatFactor: 1.5 }).success).toBe(true);
  });

  it('拒绝未成年、非整数年龄、无效系数和意外类型', () => {
    for (const invalid of [
      { age: 17 }, { age: 80.5 }, { age: 30.2 }, { age: 81 }, { age: '' }, { age: '0x20' },
      { height: 119.9 }, { height: 230.1 }, { weight: 29.9 }, { weight: 250.1 },
      { weight: [70] }, { weight: Infinity }, { weight: NaN }, { weight: ' ' },
      { fatFactor: true }, { fatFactor: 0.49 }, { fatFactor: 1.51 },
      { bodyType: 'invalid' }, { activityLevel: null }, { trainingLevel: 'unknown' }
    ]) {
      expect(calculatorSchema.safeParse({ ...sampleInput, ...invalid }).success).toBe(false);
    }
  });
});

const empty = { input: null, result: null };
const saved = { input: sampleInput, result: generatePlan(sampleInput) };

afterEach(() => {
  vi.unstubAllGlobals();
  usePlanStore.setState({ ...empty, storageError: null });
});

describe('计划恢复与清除', () => {
  it('仅保存已验证的输入，读取后重新计算，清除时移除原记录', () => {
    const data = new Map<string, string>();
    vi.stubGlobal('window', { localStorage: {
      getItem: (key: string) => data.get(key),
      setItem: (key: string, value: string) => data.set(key, value),
      removeItem: (key: string) => data.delete(key)
    } });
    expect(saveStoredState(saved)).toBe(true);
    expect(JSON.parse(data.get('kings-carb-cycle')!)).toEqual({ input: sampleInput });
    expect(loadStoredState()).toEqual(saved);
    expect(saveStoredState(empty)).toBe(true);
    expect(data.size).toBe(0);
    expect(loadStoredState()).toEqual(empty);
  });

  it('旧版结果错误或残缺时以有效输入为准，不直接沿用缓存', () => {
    const old = { input: sampleInput, result: { tdee: 10, mediumDay: null } };
    vi.stubGlobal('window', { localStorage: { getItem: () => JSON.stringify(old) } });
    expect(loadStoredState()).toEqual(saved);
    expect(isPlanResult(saved.result)).toBe(true);
    expect(isPlanResult({ ...saved.result, lowDay: null })).toBe(false);
    expect(isUserInput({ ...sampleInput, age: '35' })).toBe(false);
  });

  it('解析失败、缺少有效输入或只剩旧结果时不展示计划', () => {
    for (const raw of [
      null, 'null', 'not JSON', JSON.stringify({ result: saved.result }),
      JSON.stringify({ ...saved, input: { ...sampleInput, age: 12 } }),
      JSON.stringify({ ...saved, input: { ...sampleInput, fatFactor: true } })
    ]) {
      vi.stubGlobal('window', { localStorage: { getItem: () => raw } });
      expect(loadStoredState()).toEqual(empty);
    }
  });

  it('浏览器阻止访问存储时可在内存中继续使用，并反馈写入和清除失败', () => {
    vi.stubGlobal('window', {
      get localStorage() { throw new Error('Storage disabled'); }
    });
    expect(loadStoredState()).toEqual(empty);
    usePlanStore.getState().setPlan(sampleInput, saved.result);
    expect(usePlanStore.getState()).toMatchObject({ ...saved, storageError: 'save' });
    usePlanStore.getState().clearPlan();
    expect(usePlanStore.getState()).toMatchObject({ ...empty, storageError: 'clear' });
  });
});
