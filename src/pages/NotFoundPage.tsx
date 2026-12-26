import { Link } from 'react-router-dom';
import { useSeo } from '../hooks/useSeo';

export default function NotFoundPage() {
  useSeo({ title: '页面未找到｜1258 碳循环', description: '此页面不存在。' });
  return (
    <div className="container-page inner-page">
      <div className="panel empty-view">
        <h1>页面未找到</h1>
        <p>你访问的页面不存在或已被移动。</p>
        <Link to="/" className="btn-primary">返回首页</Link>
      </div>
    </div>
  );
}
