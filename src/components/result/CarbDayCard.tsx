import { PlanResult } from '../../types/result';
import { dayData, dayTypes, macros, names } from '../../lib/planView';
import { formatNumber } from '../../lib/utils/format';
import { ChartNoAxesCombined } from 'lucide-react';

export default function CarbDayCard({result}: {result: PlanResult}) {
  const data = dayData(result);
  const max = Math.max(...dayTypes.flatMap(type => macros.map(([key]) => data[type][key])));
  return (
    <section className="panel compare">
      <h2><ChartNoAxesCombined />每日营养对比</h2>
      <div className="day-grid">
        {dayTypes.map(type => (
          <section key={type} className={type}>
            <h3><i className="dot" />{names[type]}日 <span>{formatNumber(data[type].calories)} kcal</span></h3>
            {macros.map(([key, name]) => (
              <div key={key} className={'macro-line ' + key}>
                {name}
                <div className="track"><i style={{ width: data[type][key] / max * 100 + '%' }}/></div>
                <strong>{formatNumber(data[type][key])} g</strong>
              </div>
            ))}
          </section>
        ))}
      </div>
      <p className="fine-print">
        日均碳水 {formatNumber(result.dailyBaseCarbs)} g，蛋白质 {formatNumber(result.dailyProtein)} g，脂肪 {formatNumber(result.dailyBaseFat)} g。周总量按未舍入的数值计算。
      </p>
    </section>
  );
}
