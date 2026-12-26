import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Clipboard, Download, CalendarPlus, PencilLine, Printer, Trash2 } from 'lucide-react';
import { usePlanStore } from '../store/usePlanStore';
import SummaryCards from '../components/result/SummaryCards';
import WeeklyScheduleCard from '../components/result/WeeklyScheduleCard';
import FoodExchangeCard from '../components/result/FoodExchangeCard';
import CarbDayCard from '../components/result/CarbDayCard';
import { copyText } from '../lib/utils/clipboard';
import { downloadJson } from '../lib/utils/export';
import { planExport, planSummary } from '../lib/planView';
import { getSampleOutput, sampleInput } from '../lib/strategies/example';
import { useSeo } from '../hooks/useSeo';
import { siteConfig } from '../config/site';
import '../styles/plan.css';

const sample = getSampleOutput();

export default function ResultPage() {
  const [search] = useSearchParams();
  const example = search.get('example') === '1';
  useSeo(example ? siteConfig.pages.example : siteConfig.pages.result);
  return <Plan example={example} key={String(example)} />;
}

function Plan({example}: {example: boolean}) {
  const store = usePlanStore();
  const result = example ? sample : store.result;
  const input = example ? sampleInput : store.input;
  const [selected, setSelected] = useState(0);
  const [status, setStatus] = useState('');
  const [manual, setManual] = useState(false);

  if (!result || !input) return (
    <div className="container-page inner-page">
      <section className="panel empty-view">
        <CalendarPlus size={46} className="empty-icon" />
        <h1>还没有个人计划</h1>
        <p>{store.storageError === 'clear' ? '未能清除浏览器中的记录，请检查网站存储权限。' : '填写身体数据后，这里会显示你的一周碳循环安排。'}</p>
        <div className="actions justify-center">
          <Link className="btn-primary" to="/calculator">开始计算 <ArrowRight size={18}/></Link>
          <Link className="btn-secondary" to="?example=1">查看示例</Link>
        </div>
      </section>
    </div>
  );

  const handleCopy = async () => {
    const ok = await copyText(planSummary(result, example));
    setManual(!ok);
    setStatus(ok ? '计划已复制到剪贴板' : '浏览器未允许自动复制，请选择下方文字手动复制。');
  };
  const handleExport = () => {
    downloadJson(planExport(result, example), example ? 'carb-cycle-example.json' : 'carb-cycle-plan.json');
    setStatus('已请求下载 JSON 文件');
  };
  return (
    <div className="container-page inner-page plan">
      <div className="page-title">
        <div>
          <h1>{example ? '示例计划' : '我的计划'}</h1>
          <p>{input.gender === 'male' ? '男' : '女'} · {input.age} 岁 · {input.height} cm · {input.weight} kg{example && <span className="example-hint">示例不会覆盖个人计划</span>}</p>
        </div>
        <Link className="btn-primary no-print" to="/calculator"><PencilLine size={17}/>{example ? '生成我的计划' : '修改参数'}</Link>
      </div>
      {!example && store.storageError === 'save' && <p role="alert" className="field-error">浏览器未能保存本次输入，刷新后可能无法恢复。</p>}
      <SummaryCards result={result} />
      <div className="plan-grid">
        <WeeklyScheduleCard result={result} selected={selected} onSelect={setSelected} />
        <FoodExchangeCard result={result} selected={selected} />
      </div>
      <CarbDayCard result={result} />
      <div className="notes">
        <p>{result.notes.join('')}</p>
        <Link className="text-link no-print" to="/disclaimer">查看计算依据与适用范围 <ArrowRight size={16}/></Link>
      </div>
      <div className="actions no-print">
        <button className="btn-primary" onClick={handleCopy}><Clipboard size={17}/>复制计划</button>
        <button className="btn-secondary" onClick={handleExport}><Download size={17}/>导出 JSON</button>
        <button className="btn-secondary" onClick={() => window.print()}><Printer size={17}/>打印</button>
        {!example && <button className="clear" onClick={() => {
          if (window.confirm('清除这台设备上保存的身体数据和计划？此操作无法撤销。')) store.clearPlan();
        }}><Trash2 size={16}/>清除记录</button>}
      </div>
      <p role="status" className="no-print fine-print">{status}</p>
      {manual && <textarea className="manual-copy" readOnly aria-label="可复制的计划" onFocus={e => e.target.select()} value={planSummary(result, example)} />}
    </div>
  );
}
