import { CalendarDays } from 'lucide-react';
import { PlanResult } from '../../types/result';
import { dayData, days, names, weekdays } from '../../lib/planView';
import { formatNumber } from '../../lib/utils/format';

interface ScheduleProps {
  result: PlanResult;
  selected: number;
  onSelect: (index: number) => void;
}

export default function WeeklyScheduleCard({ result, selected, onSelect }: ScheduleProps) {
  const data = dayData(result);
  const max = Math.max(...days.map(type => data[type].calories));
  return (
    <section className="panel weekly">
      <div className="section-title">
        <h2><CalendarDays />一周安排</h2>
        <span>全周 {formatNumber(result.weeklyCalories)} kcal</span>
      </div>
      <div className="week" role="group" aria-label="选择日期查看摄入和食物换算">
        {days.map((type, index) => (
          <button key={index} className={type} onClick={() => onSelect(index)} aria-pressed={index === selected}>
            <span>{weekdays[index]}</span>
            <i style={{height: (data[type].calories / max) * 76}} />
            <strong>{names[type]}</strong>
            <span className="week-kcal">{formatNumber(data[type].calories, 0)}<span className="sr-only"> 千卡</span></span>
          </button>
        ))}
      </div>
      <p className="fine-print">柱高表示当天热量（kcal），点选日期查看详情。每周 2 天高碳、3 天中碳、2 天低碳，星期顺序仅为示例。</p>
    </section>
  );
}
