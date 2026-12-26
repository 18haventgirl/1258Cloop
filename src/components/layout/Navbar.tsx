import { useEffect, useState } from 'react';
import { BookOpen, Moon, Sun } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const links = [
  ['/', '首页'],
  ['/calculator', '计算器'],
  ['/#foods', '食物速查'],
  ['/result', '我的计划']
];

export default function Navbar() {
  const { pathname, hash } = useLocation();
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark');
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 18);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  const toggleTheme = () => {
    const theme = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    setDark(!dark);
    try { localStorage.setItem('1258-theme', theme); } catch { /* 仍可在当前页切换 */ }
  };

  return (
    <header className={'topbar no-print' + (scrolled ? ' scrolled' : '')}>
      <div className="container-page topbar-content">
        <Link to="/" className="brand" aria-label="1258 碳循环首页">
          <img src="/favicon.svg" width="40" height="40" alt="" />
          <span><b>1258</b> 碳循环</span>
        </Link>
        <nav aria-label="主导航" className="glass nav-pill">
          {links.map(([url, text]) => (
            <Link key={url} to={url} aria-current={pathname + hash === url ? 'page' : undefined}>{text}</Link>
          ))}
        </nav>
        <div className="header-tools">
          <Link to="/disclaimer" className="help-link" aria-current={pathname === '/disclaimer' ? 'page' : undefined}>
            <BookOpen size={18} />使用说明
          </Link>
          <button className="glass circle" onClick={toggleTheme} aria-label={dark ? '切换浅色模式' : '切换深色模式'}>
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
