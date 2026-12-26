import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="container-page site-footer">
      <span>© 1258 碳循环</span>
      <span>仅供成年人饮食规划参考，不构成医疗建议。</span>
      <Link to="/disclaimer">计算依据与免责声明</Link>
    </footer>
  );
}
