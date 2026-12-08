import { useCallback, useEffect, useState } from 'react';
import axiosClient, { setTraceListener } from './api/axiosClient';
import FeatureFlowGuide from './components/FeatureFlowGuide';
import LifecycleTracer from './components/LifecycleTracer';
import ProductForm from './components/ProductForm';
import ProductTable from './components/ProductTable';

/**
 * Tier 1: The Dining Room (React SPA on Port :5173)
 *
 * Notice: ZERO hardcoded mockData.json here!
 * Every category and product displayed on screen comes live from
 * Laragon MySQL (:3306) via our Laravel REST API (:8000).
 */
export default function App() {
  const [activeView, setActiveView] = useState('demo');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [apiConnected, setApiConnected] = useState(false);
  const [lastTrace, setLastTrace] = useState(null);

  // Subscribe LifecycleTracer to every Axios request/response
  useEffect(() => {
    setTraceListener((traceEvent) => {
      setLastTrace(traceEvent);
    });
    return () => setTraceListener(null);
  }, []);

  // Fetch Categories (Parent Table) from GET /api/categories
  const fetchCategories = useCallback(async () => {
    try {
      const response = await axiosClient.get('/categories');
      setCategories(response.data);
    } catch {
      // Connection error is already handled & surfaced by fetchProducts
    }
  }, []);

  // Fetch Products (Child Table + Category relation) from GET /api/products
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

  // Initial page load: fetch categories first, then products so the tracer highlights GET /api/products
  useEffect(() => {
    async function loadInitialData() {
      await fetchCategories();
      await fetchProducts();
    }
    loadInitialData();
  }, [fetchCategories, fetchProducts]);

  // When POST /api/products returns 201 Created, add the saved MySQL row immediately
  function handleProductCreated(newProduct) {
    setProducts((prev) => [newProduct, ...prev]);
    setApiConnected(true);
  }

  return (
    <div className="app-shell">
      {/* Header & 3-Tier Architecture Status Banner */}
      <header className="hero-header">
        <div className="hero-inner">
          <div className="hero-title-group">
            <span className="course-badge">CC013.23 • WEEK 2 LIVE DEMO</span>
            <h1>3-Tier Full-Stack Product Vault</h1>
            <p className="hero-subtitle">
              Decoupled React SPA talking to Laravel REST API &amp; Laragon MySQL — zero mock JSON.
            </p>
          </div>

          <div className="hero-actions">
            <div className="view-switcher" role="tablist" aria-label="App View Mode">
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
                aria-selected={activeView === 'flow'}
                className={`switch-btn ${activeView === 'flow' ? 'switch-active' : ''}`}
                onClick={() => setActiveView('flow')}
              >
                Build Flow Simulator (8 Steps)
              </button>
            </div>

            {activeView === 'demo' && (
              <button
                type="button"
                className="btn btn-gold"
                onClick={fetchProducts}
                disabled={loading}
              >
                {loading ? 'Reloading...' : 'Reload Products (GET /api/products)'}
              </button>
            )}
          </div>
        </div>

        {/* 3-Tier Architecture Status Strip */}
        <div className="tier-banner">
          <div className="tier-pill">
            <span className="dot dot-online" />
            <strong>Tier 1: React SPA</strong>
            <code>:5173</code>
            <span className="tier-role">Dining Room</span>
          </div>

          <span className="tier-arrow" aria-hidden="true">
            → HTTP / JSON →
          </span>

          <div className="tier-pill">
            <span className={`dot ${apiConnected ? 'dot-online' : 'dot-offline'}`} />
            <strong>Tier 2: Laravel API</strong>
            <code>:8000</code>
            <span className="tier-role">Kitchen</span>
          </div>

          <span className="tier-arrow" aria-hidden="true">
            → Eloquent SQL →
          </span>

          <div className="tier-pill">
            <span className={`dot ${apiConnected ? 'dot-online' : 'dot-offline'}`} />
            <strong>Tier 3: Laragon MySQL</strong>
            <code>:3306</code>
            <span className="tier-role">webdev2_app</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-container">
        {activeView === 'flow' ? (
          <FeatureFlowGuide />
        ) : (
          <>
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
          </>
        )}
      </main>
    </div>
  );
}
