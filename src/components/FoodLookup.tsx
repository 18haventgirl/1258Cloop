import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ArrowUpRight, ChevronLeft, ChevronRight, Minus, Plus, Search, SearchX, X, Utensils } from 'lucide-react';
import { Food, foods, toKcal } from '../config/foods';
import { formatNumber } from '../lib/utils/format';
import '../styles/foods.css';

const categories = ['全部', '主食', '蛋白质', '蔬菜', '水果'] as const;
const columns = [
  ['energyKj', '热量', 'kcal'], ['carbs', '碳水', 'g'], ['protein', '蛋白质', 'g'], ['fat', '脂肪', 'g']
] as const;
type SortKey = typeof columns[number][0];
const pageSize = 8;

function amount(food: Food, key: SortKey, grams: number) {
  const per100 = key === 'energyKj' ? toKcal(food.energyKj) : food[key];
  const value = per100 * grams / 100;
  return value > 0 && value < 0.05 ? '<0.1' : formatNumber(value);
}

export default function FoodLookup() {
  const tools = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<typeof categories[number]>('全部');
  const [weight, setWeight] = useState('100');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<{ key: SortKey; descending: boolean }>();
  const grams = Number(weight);
  const valid = grams >= 1 && grams <= 9999;
  const keyword = query.trim().toLowerCase();
  const filtered = foods.filter(food =>
    (category === '全部' || food.category === category) &&
    [food.name, ...food.aliases].some(name => name.toLowerCase().includes(keyword))
  );
  if (sort) filtered.sort((a, b) => (a[sort.key] - b[sort.key]) * (sort.descending ? -1 : 1));
  const pages = Math.ceil(filtered.length / pageSize);
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  const toggleSort = (key: SortKey) => {
    setSort(sort?.key !== key ? { key, descending: true } : sort.descending ? { key, descending: false } : undefined);
    setPage(1);
  };
  const changePage = (n: number) => {
    if (n === page) return;
    setPage(n);
    tools.current?.scrollIntoView({ block: 'nearest' });
  };
  const adjust = (delta: number) => setWeight(String(valid ? Math.max(1, Math.min(9999, Number((grams + delta).toFixed(8)))) : 100));

  return (
    <section className="panel foods" id="foods" aria-labelledby="food-title">
      <div className="food-top">
        <h2 id="food-title"><Utensils aria-hidden="true" />食物营养速查</h2>
        <div className="search">
          <Search size={19} />
          <input type="search" aria-label="搜索食物" placeholder="搜索食物，如米饭、鸡胸肉"
            value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} />
          <button aria-label="清空搜索" disabled={!query} onClick={() => { setQuery(''); setPage(1); }}><X size={17} /></button>
        </div>
        <select className="food-sort" aria-label="营养排序"
          value={sort ? sort.key + (sort.descending ? '-' : '+') : ''}
          onChange={({ target }) => {
            const column = columns.find(([key]) => key === target.value.slice(0, -1));
            setSort(column ? {key: column[0], descending: target.value.endsWith('-')} : undefined);
            setPage(1);
          }}>
          <option value="">排序</option>
          {columns.map(([key, name]) => (
            <optgroup label={name} key={key}>
              <option value={key + '-'}>{name} ↓</option>
              <option value={key + '+'}>{name} ↑</option>
            </optgroup>
          ))}
        </select>
      </div>
      <div className="food-tools" ref={tools}>
        <div className="filters" role="group" aria-label="食物分类">
          {categories.map(item => (
            <button key={item} aria-pressed={category === item}
              onClick={() => { setCategory(item); setPage(1); }}>{item}</button>
          ))}
        </div>
        <div className="portion">
          <label htmlFor="weight-food">可食部重量</label>
          <div className="stepper">
            <button onClick={() => adjust(-10)} disabled={valid && grams <= 1} aria-label="减少 10 克"><Minus size={15}/></button>
            <input id="weight-food" type="number" inputMode="decimal" min={1} max={9999} step="any" value={weight}
              onChange={event => setWeight(event.target.value)} aria-invalid={!valid} aria-describedby="portion-note" aria-label="可食部重量（克）" />
            <span>g</span>
            <button onClick={() => adjust(10)} disabled={valid && grams >= 9999} aria-label="增加 10 克"><Plus size={15}/></button>
          </div>
          <button className="text-link" disabled={weight === '100'} title="重置为 100 g" onClick={() => setWeight('100')}>重置</button>
        </div>
      </div>
      <p id="portion-note" className="field-error text-right" role="alert">{!valid && '请输入 1–9999 g 之间的重量'}</p>
      <table className="food-table">
        <caption className="sr-only">{valid ? '每 ' + grams + ' 克可食部营养成分' : '请填写食物重量'}</caption>
        <thead>
          <tr>
            <th scope="col">食物名称</th>
            {columns.map(([key, name, unit]) => {
              const active = sort?.key === key;
              const Icon = !active ? ArrowUpDown : sort.descending ? ArrowDown : ArrowUp;
              return (
                <th key={key} scope="col" aria-sort={active ? sort.descending ? 'descending' : 'ascending' : 'none'}>
                  <button onClick={() => toggleSort(key)}>
                    <i className={'dot ' + key}/>{name} <small>({unit})</small><Icon size={13}/>
                  </button>
                </th>
              );
            })}
            <th scope="col">数据来源</th>
          </tr>
        </thead>
        <tbody>
          {visible.map(food => (
            <tr key={food.id}>
              <th scope="row"><span className="food-name"><img loading="lazy" alt="" src={'/foods/' + food.id + '.webp'} width="44" height="44" />{food.name}</span></th>
              {columns.map(([key, name, unit]) => (
                <td key={key}>
                  <span className="mobile-unit"><i className={'dot ' + key}/>{name}</span>
                  <strong>{valid ? amount(food, key, grams) : '—'}</strong>
                  <small className="mobile-unit">{unit}</small>
                </td>
              ))}
              <td><a href={food.sourceUrl} target="_blank" rel="noreferrer" aria-label={food.name + '来源 ' + food.source}>
                {food.source.startsWith('USDA') ? 'USDA' : food.source}<ArrowUpRight size={14}/>
              </a></td>
            </tr>
          ))}
        </tbody>
      </table>
      {!filtered.length && <div className="no-food" role="status">
        <SearchX size={32} /><p>当前分类中没有匹配的食物</p>
        <button className="text-link" onClick={() => { setQuery(''); setCategory('全部'); }}>查看全部食物</button>
      </div>}
      <div className="pager">
        <span role="status">共 {filtered.length} 项{valid && ' · 每 ' + grams + ' g 可食部'}</span>
        {pages > 1 && <nav aria-label="食物分页">
          <button onClick={() => changePage(page - 1)} aria-label="上一页" disabled={page === 1}><ChevronLeft size={17} /></button>
          {Array.from({ length: pages }, (_, i) => i + 1).map(n => (
            <button key={n} aria-current={page === n ? 'page' : undefined} onClick={() => changePage(n)}>{n}</button>
          ))}
          <button onClick={() => changePage(page + 1)} aria-label="下一页" disabled={page === pages}><ChevronRight size={17} /></button>
        </nav>}
      </div>
      <p className="fine-print">按可食部分的重量折算。请区分生重与熟重，品种、含水量和烹饪方法都会影响数值。图片仅供识别，具体以文字和食品标签为准。</p>
    </section>
  );
}
