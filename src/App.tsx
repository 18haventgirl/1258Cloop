import { useLayoutEffect, useRef } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import CalculatorPage from './pages/CalculatorPage';
import ResultPage from './pages/ResultPage';
import DisclaimerPage from './pages/DisclaimerPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  const { pathname, search, hash, key } = useLocation();
  const shell = useRef<HTMLDivElement>(null);

  // 内容缩短前保留当前视口底部，避免浏览器在页尾强制回滚。
  const keepViewport = () => {
    if (pathname !== '/' && pathname !== '/calculator') return;
    shell.current?.style.setProperty('--scroll-offset', Math.max(0, window.scrollY) + 'px');
  };

  useLayoutEffect(() => {
    shell.current?.style.removeProperty('--scroll-offset');
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, search, hash]);

  useLayoutEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key]);

  return (
    <div className="app-shell" ref={shell}>
      <Navbar />
      <main id="main" onChangeCapture={keepViewport} onClickCapture={keepViewport}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/calculator" element={<CalculatorPage />} />
          <Route path="/result" element={<ResultPage />} />
          <Route path="/disclaimer" element={<DisclaimerPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
