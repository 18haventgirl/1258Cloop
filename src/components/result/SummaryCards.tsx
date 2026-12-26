import { TriangleAlert } from 'lucide-react';
import { PlanResult } from '../../types/result';
import { balance } from '../../lib/planView';
import { formatNumber } from '../../lib/utils/format';

export function Warnings({ warnings }: { warnings: string[] }) {
  return warnings.length ? (
    <aside className="cautions">
      <TriangleAlert size={19} />
      <div>{warnings.map(item => <p key={item}>{item}</p>)}</div>
    </aside>
  ) : null;
}

export default function SummaryCards({ result }: { result: PlanResult }) {
  const stats = [
    ['静息消耗 · REE', formatNumber(result.bmr)],
    ['每日总消耗 · TDEE', formatNumber(result.tdee)],
    ['日均摄入', formatNumber(result.averageCalories)],
    ['日均摄入 − 消耗', balance(result.energyBalance)]
  ];
  return (
    <section className="panel energy-panel" aria-label="能量估算">
      <dl className="energy-stats">
        {stats.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value} <small>kcal</small></dd>
          </div>
        ))}
      </dl>
      <Warnings warnings={result.warnings} />
    </section>
  );
}
