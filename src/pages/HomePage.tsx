import { Link } from 'react-router-dom';
import { ArrowRight, ChartNoAxesColumn, Droplet, Fish, Wheat } from 'lucide-react';
import FoodLookup from '../components/FoodLookup';
import { useSeo } from '../hooks/useSeo';
import { siteConfig } from '../config/site';

export default function HomePage() {
  useSeo(siteConfig.pages.home);
  return (
    <div className="home">
      <div className="container-page">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow"><i />Carb Cycling</p>
            <h1 id="hero-title">碳循环<span>计算器</span></h1>
            <p className="hero-desc">根据身体数据和活动水平，估算每日能量消耗，<br className="wide-break" />规划一周高、中、低碳日的营养分配。</p>
            <div className="actions">
              <Link className="btn-primary" to="/calculator">开始计算 <ArrowRight size={19} /></Link>
              <Link className="btn-secondary" to="/result?example=1"><ChartNoAxesColumn size={18} />查看示例</Link>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="orb orb-a" />
            <div className="orb orb-b" />
            <img className="bowl" width="1024" height="819" src="/bowl.webp" alt="" />
            <div className="glass nutrient-chip carbs"><span><Wheat /></span>碳水</div>
            <div className="glass nutrient-chip protein"><span><Fish /></span>蛋白质</div>
            <div className="glass nutrient-chip fat"><span><Droplet /></span>脂肪</div>
          </div>
        </section>
        <FoodLookup />
      </div>
    </div>
  );
}
