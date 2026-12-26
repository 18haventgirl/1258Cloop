import { Link } from 'react-router-dom';
import { CircleHelp } from 'lucide-react';
import CalculatorForm from '../components/form/CalculatorForm';
import { useSeo } from '../hooks/useSeo';
import { siteConfig } from '../config/site';

export default function CalculatorPage() {
  useSeo(siteConfig.pages.calculator);
  return (
    <div className="container-page inner-page">
      <div className="page-title">
        <div>
          <h1>碳循环计算器</h1>
          <p>活动水平用于估算消耗，体重和营养系数决定计划摄入量。</p>
        </div>
        <Link className="text-link" to="/disclaimer"><CircleHelp size={17} />计算依据</Link>
      </div>
      <CalculatorForm />
    </div>
  );
}
