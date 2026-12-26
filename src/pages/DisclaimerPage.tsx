import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Calculator, Database, ShieldCheck } from 'lucide-react';
import { useSeo } from '../hooks/useSeo';
import { siteConfig } from '../config/site';
import { activityMultipliers, weeklyDayCounts, weeklyCarbRatios, weeklyFatRatios } from '../config/nutrition';
import { dayTypes, names } from '../lib/planView';
import '../styles/guide.css';

export default function DisclaimerPage() {
  useSeo(siteConfig.pages.disclaimer);
  return (
    <div className="container-page inner-page guide">
      <div className="page-title">
        <h1>使用说明与计算依据</h1>
        <Link to="/calculator" className="btn-primary">开始计算 <ArrowRight size={18}/></Link>
      </div>
      <section className="panel">
        <h2><BookOpen/>如何读懂计划</h2>
        <p>先在计算器里填入身体数据和活动水平。再选择碳水、蛋白质和脂肪系数，预览日均摄入与消耗。生成计划后，选择某个星期几可查看当天的营养分配和等量碳水换算。</p>
        <p>差值等于日均摄入减去估算的每日总消耗。负值表示可能存在热量缺口，正值表示可能有盈余。工具不会根据消耗自动制定减脂目标，也无法预测体重变化。</p>
      </section>
      <section className="panel">
        <h2><Calculator/>能量与营养怎么算</h2>
        <h3>静息能量消耗（REE）</h3>
        <p>采用 <a href="https://pubmed.ncbi.nlm.nih.gov/2305711/" target="_blank" rel="noreferrer">Mifflin–St Jeor 简化公式</a>，结果单位为 kcal/天。原研究包含 19–78 岁成年人。导出时为兼容旧版，字段名仍是 bmr。</p>
        <p className="formula">10 × 体重（kg）+ 6.25 × 身高（cm）− 5 × 年龄（岁）<br/>男性在此基础上加 5，女性减 161。</p>
        <h3>每日总消耗（TDEE）</h3>
        <p>静息能量消耗乘以活动系数。项目预设从久坐到极高活动量依次为 {Object.values(activityMultipliers).join('、')}，只能粗略反映活动量。改变这个系数只影响消耗估算。</p>
        <h3>一周分配</h3>
        <p>体重乘以各营养系数（g/kg）得到日均克数，再乘 7 得到周总量。蛋白质每天相同，碳水和脂肪先按下表分配，再分别除以该类天数。系数和比例均为本项目的规划模板，不能据此判断体质或个人营养需求。</p>
        <table>
          <caption className="sr-only">各类日占全周碳水和脂肪的比例</caption>
          <thead><tr><th>类型</th><th>天数</th><th>周碳水</th><th>周脂肪</th></tr></thead>
          <tbody>
            {dayTypes.map(key => (
              <tr key={key}><th>{names[key]}日</th><td>{weeklyDayCounts[key]}</td>
                <td>{weeklyCarbRatios[key] * 100}%</td><td>{weeklyFatRatios[key] * 100}%</td></tr>
            ))}
          </tbody>
        </table>
        <p>按<a href="https://www.fda.gov/media/109430/download#page=8" target="_blank" rel="noreferrer">常用能量换算系数</a>估算，每克碳水和蛋白质各计 4 kcal，每克脂肪计 9 kcal。全周热量除以 7 为日均摄入，按未舍入数据计算。</p>
      </section>
      <section className="panel">
        <h2><Database/>食物数据与分量</h2>
        <p><Link to="/#foods">食物速查</Link>中每行都附原始来源，分别来自中国疾控中心营养与健康所的食物成分数据及美国农业部 FoodData Central。中国食物成分表页面注明，未经许可不得用于商业目的。</p>
        <p>输入可食部分的克数，营养值按重量等比换算。能量使用数据源中的能量值，按 <a href="https://www.nist.gov/glossary-term/19621" target="_blank" rel="noreferrer">1 kcal = 4.184 kJ</a> 折算，可能与三大营养素反推的结果略有不同。计划页可切换 25 g、50 g 或当天全部碳水，按同一来源反算等量食物的可食重量。</p>
      </section>
      <section className="panel">
        <h2><ShieldCheck/>适用范围与免责声明</h2>
        <p>仅供 18–80 岁成年人估算和比较。未成年人、孕期或哺乳期人群不适用。存在慢性疾病、进食障碍或特殊营养需求时，请先咨询医生或注册营养师。工具不提供医疗诊断或个体化膳食处方。</p>
        <p>参考 <a href="https://www.niddk.nih.gov/bwp" target="_blank" rel="noreferrer">NIDDK 体重规划工具</a>的低摄入提示，本工具会标出低于 1,000 kcal 的日期。这个数值仅用于触发提醒，超过它也无法保证营养充足。</p>
        <p>计算在本机完成。生成计划会将输入保存在当前浏览器中，下一次读取时重新计算。共用设备上可在“我的计划”中清除记录。清除记录不会删除已经导出的文件。</p>
      </section>
    </div>
  );
}
