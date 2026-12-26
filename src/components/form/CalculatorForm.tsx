import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Activity, UserRound, SlidersHorizontal, LockKeyhole, RotateCcw } from 'lucide-react';
import { calculatorSchema, CalculatorFormValues } from './schema';
import { Warnings } from '../result/SummaryCards';
import { generatePlan } from '../../lib/strategies/defaultStrategy';
import { sampleInput } from '../../lib/strategies/example';
import { usePlanStore } from '../../store/usePlanStore';
import { activityMultipliers, carbFactorsByBodyType, proteinFactorsByTrainingLevel, kcalPerMacro } from '../../config/nutrition';
import { balance } from '../../lib/planView';
import { formatNumber } from '../../lib/utils/format';
import { PlanResult } from '../../types/result';
import '../../styles/calculator.css';

const activityLabels = {
  sedentary: '久坐 · 很少运动', light: '轻度 · 偶尔运动',
  moderate: '中度 · 规律运动', high: '高度 · 频繁训练或体力劳动',
  very_high: '极高 · 高强度训练及重体力工作'
};

function ringFill(result: PlanResult) {
  const { dailyBaseCarbs, dailyProtein, averageCalories } = result;
  const endCarbs = 100 * dailyBaseCarbs * kcalPerMacro.carbs / averageCalories;
  const endProtein = endCarbs + 100 * dailyProtein * kcalPerMacro.protein / averageCalories;
  return 'conic-gradient(#168aff ' + endCarbs + '%, #ff8748 0 ' + endProtein + '%, #18bc95 0)';
}

function Preview({result}: {result: PlanResult | null}) {
  const display = (value?: number) => value === undefined ? '—' : formatNumber(value);
  return (
    <>
      <div className="preview-graph">
        <div className="macro-ring" style={{background: result ? ringFill(result) : 'var(--soft)'}}>
          <div>日均摄入<strong>{display(result?.averageCalories)}</strong>kcal</div>
        </div>
        <div>
          <div className="carbs"><i className="dot" />碳水 <b>{display(result?.dailyBaseCarbs)} g</b></div>
          <div className="protein"><i className="dot" />蛋白质 <b>{display(result?.dailyProtein)} g</b></div>
          <div className="fat"><i className="dot" />脂肪 <b>{display(result?.dailyBaseFat)} g</b></div>
        </div>
      </div>
      <p className="fine-print" role="status">{result ? '圆环表示三大营养素的日均供能占比。' : '请检查输入，填好后会自动更新预览。'}</p>
      <dl className="preview-data">
        <div><dt>静息消耗估算</dt><dd>{display(result?.bmr)} kcal</dd></div>
        <div><dt>每日总消耗估算</dt><dd>{display(result?.tdee)} kcal</dd></div>
        <div><dt>日均摄入 − 消耗</dt><dd>{result ? balance(result.energyBalance) : '—'} kcal</dd></div>
      </dl>
    </>
  );
}

export default function CalculatorForm() {
  const navigate = useNavigate();
  const { input, setPlan } = usePlanStore();
  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm<CalculatorFormValues>({
    resolver: zodResolver(calculatorSchema),
    mode: 'onTouched',
    defaultValues: input ?? sampleInput
  });
  const parsed = calculatorSchema.safeParse(watch());
  const result = parsed.success ? generatePlan(parsed.data) : null;
  const onSubmit = (values: CalculatorFormValues) => {
    setPlan(values, generatePlan(values));
    navigate('/result');
  };

  const numericField = (name: 'age'|'height'|'weight'|'fatFactor', label: string, unit: string, min: number, max: number) => (
    <div className="form-field">
      <label htmlFor={name}>{label}</label>
      <div className="num-field">
        <input type="number" id={name} inputMode={name === 'age' ? 'numeric' : 'decimal'}
          step={name === 'age' ? 1 : 'any'} min={min} max={max} {...register(name)}
          aria-invalid={!!errors[name]} aria-describedby={name + '-note'} />
        <span>{unit}</span>
      </div>
      <span id={name + '-note'} className="field-error">{errors[name]?.message}</span>
    </div>
  );

  return (
    <form className="calculator" noValidate onSubmit={handleSubmit(onSubmit)}>
      <div className="panel form-panel">
        <div className="section-title">
          <h2><UserRound/>身体数据</h2>
          <button className="text-link" type="button" onClick={() => reset(input ?? sampleInput)}><RotateCcw size={15}/>{input ? '还原已保存数据' : '还原示例'}</button>
        </div>
        <p className="fine-print">{input ? '已读取本机保存的数据，生成计划后会更新。' : '初始数值为示例，请改为你的实际数据。适用年龄为 18–80 岁。'}</p>
        <div className="field-grid">
          <fieldset className="form-field">
            <legend>性别</legend>
            <div className="choice">
              <label><input type="radio" {...register('gender')} value="male" /><span>男</span></label>
              <label><input type="radio" {...register('gender')} value="female" /><span>女</span></label>
            </div>
          </fieldset>
          {numericField('age','年龄','岁',18,80)}
          {numericField('height','身高','cm',120,230)}
          {numericField('weight','体重','kg',30,250)}
          <label className="form-field full">活动水平
            <select {...register('activityLevel')}>
              {Object.entries(activityMultipliers).map(([key, value]) => (
                <option key={key} value={key}>{activityLabels[key as keyof typeof activityLabels]} × {value}</option>
              ))}
            </select>
          </label>
        </div>
        <h2><SlidersHorizontal/>营养系数</h2>
        <p className="fine-print">每公斤体重对应的日均克数。可按需调整，预设值仅用于演示分配方式。</p>
        <div className="field-grid factors">
          <label className="form-field">碳水
            <select {...register('bodyType')}>
              {Object.entries(carbFactorsByBodyType).map(([key, factor]) => <option value={key} key={key}>{factor.toFixed(1)} g/kg</option>)}
            </select>
          </label>
          <label className="form-field">蛋白质
            <select {...register('trainingLevel')}>
              {Object.entries(proteinFactorsByTrainingLevel).map(([key, factor]) => <option value={key} key={key}>{factor.toFixed(1)} g/kg</option>)}
            </select>
          </label>
          {numericField('fatFactor','脂肪','g/kg',0.5,1.5)}
        </div>
      </div>
      <section className="panel preview">
        <h2><Activity/>实时预览</h2>
        <Preview result={result} />
        <button className="btn-primary" type="submit" disabled={isSubmitting} aria-describedby="preview-warnings">生成一周计划 <ArrowRight size={19}/></button>
        <p className="fine-print private"><LockKeyhole size={14}/>生成后仅在此浏览器保存，可在“我的计划”中清除。</p>
        <div id="preview-warnings" aria-live="polite"><Warnings warnings={result?.warnings ?? []} /></div>
      </section>
    </form>
  );
}
