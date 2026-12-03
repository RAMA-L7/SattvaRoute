import { useEffect, useState } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Layout, type ThemeMode } from './components/Layout';
import { OverviewPage } from './pages/OverviewPage';
import { PipelineLabPage } from './pages/PipelineLabPage';
import { EvidenceLedgerPage } from './pages/EvidenceLedgerPage';
import { CapabilitiesPage } from './pages/CapabilitiesPage';
import { DocsQuickstartPage } from './pages/DocsQuickstartPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('sattvaroute-theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore storage failure
    }
    return 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('sattvaroute-theme', theme);
    } catch {
      // ignore storage failure
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <HashRouter>
      <ScrollToTop />
      <Layout theme={theme} onToggleTheme={toggleTheme}>
        <Routes>
          <Route path="/" element={<OverviewPage theme={theme} />} />
          <Route path="/pipeline" element={<PipelineLabPage theme={theme} />} />
          <Route path="/evidence" element={<EvidenceLedgerPage />} />
          <Route path="/capabilities" element={<CapabilitiesPage />} />
          <Route path="/docs" element={<DocsQuickstartPage />} />
          <Route path="*" element={<OverviewPage theme={theme} />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}

export default App;
