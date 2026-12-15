import { useCallback, useEffect, useState } from 'react';
import axiosClient, { setTraceListener } from './api/axiosClient';
import FeatureFlowGuide from './components/FeatureFlowGuide';
import LifecycleTracer from './components/LifecycleTracer';
import ProductForm from './components/ProductForm';
import ProductTable from './components/ProductTable';
import SuppliersPage from './components/SuppliersPage';

/**
 * Tier 1: The Dining Room (React SPA on Port :5173)
 *
 * CC013.23 Week 2 Template Repository:
 * - Tab 1 ("Live Product Vault"): Working 3-tier app talking live to Laravel (:8000) & MySQL (:3306)
 * - Tab 2 ("Suppliers Directory"): TLA 3 live suppliers page
 * - Tab 3 ("Architecture Simulator"): Interactive 9-step animated map of this exact codebase
 */
export default function App() {
  const [activeView, setActiveView] = useState('demo');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [apiConnected, setApiConnected] = useState(false);
  const [lastTrace, setLastTrace] = useState(null);

  useEffect(() => {
    setTraceListener((traceEvent) => {
      setLastTrace(traceEvent);
    });
    return () => setTraceListener(null);
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const response = await axiosClient.get('/categories');
      setCategories(response.data);
    } catch {
      // Handled by fetchProducts status banner
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setLoadError('');

    try {
      const response = await axiosClient.get('/products');
      setProducts(response.data);
      setApiConnected(true);
    } catch {
      setApiConnected(false);
      setLoadError(
        'Unable to connect to http://127.0.0.1:8000/api/products. Confirm Laragon MySQL (:3306) and `php artisan serve` (:8000) are running.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    async function loadInitialData() {
      await fetchCategories();
      await fetchProducts();
    }
    loadInitialData();
  }, [fetchCategories, fetchProducts]);

  function handleProductCreated(newProduct) {
    setProducts((prev) => [newProduct, ...prev]);
    setApiConnected(true);
  }

  return (
    <div className="app-shell">
      {/* Unified Editorial Top Navigation Bar */}
      <header className="editorial-header">
        <div className="header-top-row">
          <div className="brand-block">
            <div className="brand-mark" aria-hidden="true">🍽</div>
            <div>
              <div className="brand-eyebrow">CC013.23 • WEEK 2 TEMPLATE REPO</div>
              <h1 className="brand-title">WebDev2 Restaurant Kitchen</h1>
            </div>
          </div>

          <nav className="view-switcher" role="tablist" aria-label="App View Mode">
            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'demo'}
              className={`switch-btn ${activeView === 'demo' ? 'switch-active' : ''}`}
              onClick={() => setActiveView('demo')}
            >
              Live Product Vault
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'suppliers'}
              className={`switch-btn ${activeView === 'suppliers' ? 'switch-active' : ''}`}
              onClick={() => setActiveView('suppliers')}
            >
              Suppliers Directory
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'flow'}
              className={`switch-btn ${activeView === 'flow' ? 'switch-active' : ''}`}
              onClick={() => setActiveView('flow')}
            >
              Architecture Simulator (9 Steps • CRUD)
            </button>
          </nav>

          <div className="header-cta">
            {activeView === 'demo' ? (
              <button
                type="button"
                className="dts-ink-btn dts-ink-btn-gold"
                onClick={fetchProducts}
                disabled={loading}
              >
                {loading ? 'Reloading...' : '↺ Reload Products'}
              </button>
            ) : (
              <button
                type="button"
                className="dts-ink-btn dts-ink-btn-green"
                onClick={() => setActiveView('demo')}
              >
                Try Live Vault →
              </button>
            )}
          </div>
        </div>

        {/* 3-Tier Live Connection Status Strip */}
        <div className="tier-strip">
          <div className="tier-chip">
            <span className="dot dot-online" />
            <strong>Tier 1: React SPA</strong>
            <code>:5173</code>
            <span className="tier-role">Dining Room</span>
          </div>

          <span className="tier-arrow" aria-hidden="true">→ HTTP / JSON →</span>

          <div className="tier-chip">
            <span className={`dot ${apiConnected ? 'dot-online' : 'dot-offline'}`} />
            <strong>Tier 2: Laravel API</strong>
            <code>:8000</code>
            <span className="tier-role">Kitchen</span>
          </div>

          <span className="tier-arrow" aria-hidden="true">→ Eloquent SQL →</span>

          <div className="tier-chip">
            <span className={`dot ${apiConnected ? 'dot-online' : 'dot-offline'}`} />
            <strong>Tier 3: Laragon MySQL</strong>
            <code>:3306</code>
            <span className="tier-role">webdev2_app</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-container">
        {activeView === 'suppliers' ? (
          <SuppliersPage />
        ) : activeView === 'flow' ? (
          <FeatureFlowGuide onOpenLiveVault={() => setActiveView('demo')} />
        ) : (
          <div className="vault-stack">
            <LifecycleTracer trace={lastTrace} />

            <div className="workspace-grid">
              <ProductForm
                categories={categories}
                onProductCreated={handleProductCreated}
              />

              <ProductTable
                products={products}
                categories={categories}
                loading={loading}
                loadError={loadError}
              />
            </div>
          </div>
        )}
      </main>

      {/* Author Attribution, Disclosure & IT/IP Etiquette Footer */}
      <footer className="editorial-footer">
        <div className="footer-inner">
          <div className="footer-author-row">
            <div>
              <strong>Built by Sir Joshua M. Cister</strong>{' '}
              <span className="footer-sep">•</span>{' '}
              <a
                href="https://github.com/jcister"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link"
              >
                github.com/jcister
              </a>
            </div>
            <span className="footer-badge">Supplemental Learning Platform</span>
          </div>

          <p className="footer-notice">
            <strong>Disclosure:</strong> This interactive web platform, template repository, and
            accompanying TLA worksheets are independent supplemental learning tools created by{' '}
            <strong>Sir Joshua M. Cister</strong> for CC013.23 classroom instruction and are{' '}
            <strong>not an official workbook or institutional publication</strong> of the College of
            Computer Studies (CCS).
          </p>

          <p className="footer-notice">
            <strong>IT Etiquette, Online Conduct &amp; IP Notice:</strong> Provided strictly for
            educational, non-commercial use. Please retain author attribution when cloning or
            forking, respect academic integrity by submitting original work, never commit{' '}
            <code>.env</code> secrets or personal data (PII) to public repositories, and honor
            third-party open-source licenses &amp; trademarks (Laravel, React, Vite, Axios, MySQL,
            Laragon).
          </p>
        </div>
      </footer>
    </div>
  );
}