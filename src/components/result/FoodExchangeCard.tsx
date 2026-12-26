import { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { exchangeFoods } from '../../config/foods';
import { PlanResult } from '../../types/result';
import { generateFoodExchangeExamples } from '../../lib/calculators/foodExchange';
import { dayData, days, names, weekdays, macros } from '../../lib/planView';
import { formatNumber } from '../../lib/utils/format';

export default function FoodExchangeCard({result, selected}: {result: PlanResult; selected: number}) {
  const type = days[selected];
  const current = dayData(result)[type];
  const [portion, setPortion] = useState<25 | 50 | 'all'>(50);
  const carbs = portion === 'all' ? current.carbs : portion;
  const amounts = generateFoodExchangeExamples(carbs);
  return (
    <section className="panel exchange" aria-live="polite">
      <div className="section-title">
        <h2><ArrowLeftRight />{weekdays[selected]} · {names[type]}日</h2>
        <span>{formatNumber(current.calories)} kcal</span>
      </div>
      <div className="day-totals">
        {macros.map(([key, name]) => (
          <div key={key} className={key}><i className="dot" />{name}<b>{formatNumber(current[key])} g</b></div>
        ))}
      </div>
      <div className="section-title">
        <h3>等量碳水换算</h3>
        <div className="exchange-switch" role="group" aria-label="换算的碳水克数">
          {([25, 50, 'all'] as const).map(value => (
            <button key={value} aria-pressed={value === portion} onClick={() => setPortion(value)}>
              {value === 'all' ? '全天' : value + ' g'}
            </button>
          ))}
        </div>
      </div>
      <p className="fine-print">
        下列每份各含约 <b>{formatNumber(carbs)} g</b> 碳水。<br />
        仅供比较，份量不相加，也不代表建议食量。
      </p>
      <div className="exchange-grid">
        {(['rice','mantou','pumpkin'] as const).map(key => {
          const food = exchangeFoods[key];
          return (
            <div key={key}>
              <img width="50" height="50" src={'/foods/' + food.id + '.webp'} alt="" />
              <span>{food.name}<small>每 100 g 含 {food.carbs} g 碳水</small></span>
              <strong>≈ {formatNumber(amounts[(key + 'Grams') as keyof typeof amounts])} g</strong>
            </div>
          );
        })}
      </div>
    </section>
  );
}
