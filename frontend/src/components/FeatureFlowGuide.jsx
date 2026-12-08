import { useEffect, useState } from 'react';
import KitchenCanvas from './KitchenCanvas';

/**
 * FeatureFlowGuide — Interactive Architecture Simulator for THIS Template Repo
 *
 * Walks students step-by-step through the EXACT files currently running in
 * the Live Product Vault (`categories` Parent -> `products` Child), so they
 * can observe every layer before modifying the repo for the TLA activity.
 */
const FLOW_STEPS = [
  {
    step: 1,
    tag: 'BLUEPRINT',
    tagTone: 'blue',
    shortTitle: 'Migrations',
    analogyTitle: 'Kitchen Blueprint',
    headline: 'Parent table first, Child table second',
    story:
      'Open our real migration files in `/backend/database/migrations/`. `categories` runs FIRST (earlier timestamp), and `products` runs SECOND with a Foreign Key (`category_id`) pointing to `categories.id`.',
    keyIdea:
      'Order matters in relational databases! If `products` ran before `categories`, MySQL would fail with a Foreign Key constraint error.',
    folderPath: 'backend/database/migrations/*_create_categories_table.php & *_create_products_table.php',
    treeLines: [
      'backend/',
      '  └─ database/migrations/',
      '      ├─ ...165836_create_categories_table.php  ◀ 1st (Parent)',
      '      └─ ...165844_create_products_table.php    ◀ 2nd (Child FK)',
    ],
    command: 'php artisan make:model Category -m ; php artisan make:model Product -mf',
    codeTitle: 'database/migrations/*_create_products_table.php (Live Code)',
    code: `Schema::create('products', function (Blueprint $table) {
    $table->id();
    $table->foreignId('category_id')
        ->constrained()
        ->cascadeOnDelete();
    $table->string('name', 120);
    $table->decimal('price', 10, 2);
    $table->unsignedInteger('stock')->default(0);
    $table->timestamps();
});`,
    checkpoint:
      'Open both migration files side-by-side in VS Code and compare their timestamps.',
    metrics: { table: 'categories + products', rows: '0', endpoint: '—', ui: 'Not wired' },
  },
  {
    step: 2,
    tag: 'ORM MODEL',
    tagTone: 'purple',
    shortTitle: 'Models',
    analogyTitle: 'The Pantry Manager',
    headline: 'Whitelist columns & link 1:N relations',
    story:
      'In `app/Models/`, `Category.php` defines `hasMany(Product::class)` and `Product.php` defines `belongsTo(Category::class)` plus `$fillable` so `Product::create($data)` works safely.',
    keyIdea:
      'Eloquent Models translate PHP into parameterized SQL—protecting against SQL injection and Mass Assignment vulnerabilities.',
    folderPath: 'backend/app/Models/Category.php & backend/app/Models/Product.php',
    treeLines: [
      'backend/',
      '  └─ app/Models/',
      '      ├─ Category.php  ◀ hasMany(Product::class)',
      '      └─ Product.php   ◀ $fillable + belongsTo(Category::class)',
    ],
    command: '# Inspect backend/app/Models/Category.php and Product.php in VS Code',
    codeTitle: 'app/Models/Product.php (Live Code)',
    code: `class Product extends Model
{
    use HasFactory;

    protected $fillable = ['category_id', 'name', 'price', 'stock'];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }
}`,
    checkpoint:
      'Every field in `$fillable` matches a column in `create_products_table.php`.',
    metrics: { table: 'categories + products', rows: '0', endpoint: '—', ui: 'Not wired' },
  },
  {
    step: 3,
    tag: 'SEEDING',
    tagTone: 'green',
    shortTitle: 'Seed MySQL',
    analogyTitle: 'Move-In Essentials & Staging Furniture',
    headline: 'Seed 3 categories + 25 staging products',
    story:
      'Look inside `DatabaseSeeder.php`: it inserts 3 fixed Move-In Essentials (`Peripherals`, `Audio`, `Monitors`) FIRST, then calls `Product::factory()->count(25)->create()` for bulk Staging Furniture.',
    keyIdea:
      'Run `php artisan migrate:fresh --seed` anytime to wipe and rebuild your entire demo database cleanly in ~2 seconds.',
    folderPath: 'backend/database/seeders/DatabaseSeeder.php & ProductFactory.php',
    treeLines: [
      'backend/',
      '  └─ database/',
      '      ├─ factories/ProductFactory.php   ◀ Generates 25 fake rows',
      '      └─ seeders/DatabaseSeeder.php     ◀ Inserts 3 categories + 25 products',
    ],
    command: 'php artisan migrate:fresh --seed',
    codeTitle: 'database/seeders/DatabaseSeeder.php (Live Code)',
    code: `// 1. Fixed Move-In Essentials (Parent rows FIRST!)
Category::insert([
    ['name' => 'Peripherals', 'created_at' => now(), 'updated_at' => now()],
    ['name' => 'Audio',       'created_at' => now(), 'updated_at' => now()],
    ['name' => 'Monitors',    'created_at' => now(), 'updated_at' => now()],
]);

// 2. Bulk Staging Furniture (25 realistic fake products)
Product::factory()->count(25)->create();`,
    checkpoint:
      'Query `SELECT * FROM products;` in Workbench / VS Code DB Client → 25 live rows!',
    metrics: { table: 'categories + products', rows: '3 + 25 rows', endpoint: '—', ui: 'Not wired' },
  },
  {
    step: 4,
    tag: 'GUARD 422',
    tagTone: 'red',
    shortTitle: 'Controllers',
    analogyTitle: 'The Head Chef',
    headline: 'Validate bad input (422) before MySQL',
    story:
      'Watch the red `422 Blocked!` bounce-back: `ProductController@store` runs `$request->validate()` BEFORE saving. Invalid prices or empty names get rejected automatically; valid rows return `201 Created`.',
    keyIdea:
      'Notice `Product::with("category")->latest()->get()` in `index()`—eager-loading attaches each product’s category name in the JSON dish.',
    folderPath: 'backend/app/Http/Controllers/ProductController.php & CategoryController.php',
    treeLines: [
      'backend/',
      '  └─ app/Http/Controllers/',
      '      ├─ CategoryController.php  ◀ GET /api/categories',
      '      └─ ProductController.php   ◀ index (200) & store (201 / 422)',
    ],
    command: 'php artisan make:controller ProductController --api',
    codeTitle: 'app/Http/Controllers/ProductController.php (Live Code)',
    code: `public function index(): JsonResponse {
    return response()->json(Product::with('category')->latest()->get(), 200);
}

public function store(Request $request): JsonResponse {
    $data = $request->validate([
        'category_id' => 'required|exists:categories,id',
        'name'        => 'required|string|max:120',
        'price'       => 'required|numeric|min:0',
        'stock'       => 'required|integer|min:0',
    ]);
    $item = Product::create($data);
    return response()->json($item->load('category'), 201);
}`,
    checkpoint:
      'Try submitting an empty name or negative price in Live Product Vault to trigger 422!',
    metrics: { table: 'categories + products', rows: '3 + 25 rows', endpoint: 'Controllers ✓', ui: 'Not wired' },
  },
  {
    step: 5,
    tag: 'ROUTING',
    tagTone: 'blue',
    shortTitle: 'API Routes',
    analogyTitle: 'The Receptionist / Switchboard',
    headline: 'Connect URLs in routes/api.php',
    story:
      '`routes/api.php` is the Receptionist. `Route::get("/categories", ...)` and `Route::apiResource("products", ...)` map incoming HTTP verbs (`GET`, `POST`, `PUT`, `DELETE`) to the right Controller method.',
    keyIdea:
      'Because `bootstrap/app.php` registers `routes/api.php`, every route here is automatically prefixed with `/api` and returns JSON errors.',
    folderPath: 'backend/routes/api.php',
    treeLines: [
      'backend/',
      '  ├─ bootstrap/app.php   ◀ Wires api.php into Laravel',
      '  └─ routes/api.php      ◀ Receptionist (6 REST endpoints)',
    ],
    command: 'php artisan route:list --path=api',
    codeTitle: 'routes/api.php (Live Code)',
    code: `use App\\Http\\Controllers\\CategoryController;
use App\\Http\\Controllers\\ProductController;
use Illuminate\\Support\\Facades\\Route;

Route::get('/categories', [CategoryController::class, 'index']);
Route::apiResource('products', ProductController::class);`,
    checkpoint:
      'Run `php artisan route:list --path=api` → confirms all 6 endpoints are active.',
    metrics: { table: 'categories + products', rows: '3 + 25 rows', endpoint: '6 API routes ✓', ui: 'Not wired' },
  },
  {
    step: 6,
    tag: 'HTTP BRIDGE',
    tagTone: 'amber',
    shortTitle: 'Axios Bridge',
    analogyTitle: 'The Waiter',
    headline: 'Centralized Axios bridge + CORS on :8000',
    story:
      'Look at `frontend/src/api/axiosClient.js`! React never touches MySQL directly—this shared Axios instance sends HTTP/JSON to `http://127.0.0.1:8000/api` and times every request in milliseconds for `LifecycleTracer`.',
    keyIdea:
      'If you ever see a CORS error, confirm `php artisan serve` runs on `127.0.0.1:8000` and `backend/config/cors.php` allows `:5173`.',
    folderPath: 'frontend/src/api/axiosClient.js & backend/config/cors.php',
    treeLines: [
      'frontend/',
      '  ├─ .env                        ◀ VITE_API_BASE_URL=:8000/api',
      '  └─ src/api/axiosClient.js      ◀ Shared Waiter + Timing Interceptors',
    ],
    command: '# Inspect frontend/src/api/axiosClient.js and backend/config/cors.php',
    codeTitle: 'frontend/src/api/axiosClient.js (Live Code)',
    code: `const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});`,
    checkpoint:
      'Notice how adding a new page later (like Suppliers in the TLA) reuses this exact file!',
    metrics: { table: 'categories + products', rows: '3 + 25 rows', endpoint: '6 API routes ✓', ui: 'Axios ready ✓' },
  },
  {
    step: 7,
    tag: 'REACT UI',
    tagTone: 'blue',
    shortTitle: 'React Views',
    analogyTitle: 'The Dining Room Components',
    headline: 'Render live rows & send POST requests',
    story:
      '`ProductForm.jsx` populates its Category `<select>` from `GET /api/categories` and submits `POST /api/products` (with `noValidate` to showcase 422 errors). `ProductTable.jsx` renders live MySQL rows with `.filter()` pills.',
    keyIdea:
      'Zero `mockData.json` anywhere! State starts empty `useState([])` and fills strictly from Laravel’s live JSON response.',
    folderPath: 'frontend/src/components/ProductForm.jsx & ProductTable.jsx',
    treeLines: [
      'frontend/',
      '  └─ src/components/',
      '      ├─ LifecycleTracer.jsx  ◀ Live 8-step HTTP telemetry',
      '      ├─ ProductForm.jsx      ◀ POST /api/products (201 & 422)',
      '      └─ ProductTable.jsx     ◀ GET /api/products + .filter() pills',
    ],
    command: '# Inspect ProductForm.jsx and ProductTable.jsx in VS Code',
    codeTitle: 'frontend/src/components/ProductForm.jsx (Live Code)',
    code: `// Sends JSON payload to POST http://127.0.0.1:8000/api/products
const response = await axiosClient.post('/products', {
  category_id: categoryId === '' ? '' : Number(categoryId),
  name,
  price,
  stock,
});
// 201 Created -> prepend to ProductTable; 422 -> render field errors`,
    checkpoint:
      'Check `ProductTable.jsx` to see how Web Dev 1 `.filter()` pairs with live MySQL data.',
    metrics: { table: 'categories + products', rows: '3 + 25 rows', endpoint: '6 API routes ✓', ui: 'Form + Table ✓' },
  },
  {
    step: 8,
    tag: 'F5 PROOF',
    tagTone: 'green',
    shortTitle: 'Live Loop & F5',
    analogyTitle: 'Full 3-Tier Loop Complete!',
    headline: 'Test Live Product Vault → then modify for TLA',
    story:
      '`App.jsx` ties everything together! Switch to **Live Product Vault**, add *"UIC Mechanical Keyboard"* (`2499`, stock `10`), watch `201 Created` in `LifecycleTracer`, and press **F5** to prove it persists in MySQL.',
    keyIdea:
      'Template Repo Workflow: Once you understand all 8 steps here, follow `TLA_Week2_FullStack_Simulation.md` to build a new `suppliers` table + React page using this exact pattern!',
    folderPath: 'frontend/src/App.jsx + TLA_Week2_FullStack_Simulation.md',
    treeLines: [
      'webdev2-lesson2-demo/',
      '  ├─ frontend/src/App.jsx                 ◀ Wires Vault + Simulator',
      '  └─ TLA_Week2_FullStack_Simulation.md    ◀ Your Lab Modification Guide',
    ],
    command: 'php artisan serve   # Terminal 1  |  npm run dev   # Terminal 2',
    codeTitle: 'frontend/src/App.jsx (Live Fetch Flow)',
    code: `useEffect(() => {
  async function loadInitialData() {
    await fetchCategories(); // GET /api/categories
    await fetchProducts();   // GET /api/products
  }
  loadInitialData();
}, [fetchCategories, fetchProducts]);`,
    checkpoint:
      'Click "Open Live Product Vault" below to run the 422 Validation + F5 Persistence tests!',
    metrics: { table: 'webdev2_app ✓', rows: '25+ live', endpoint: '200 / 201 / 422', ui: 'Full Loop ✓' },
  },
];

export default function FeatureFlowGuide({ onOpenLiveVault }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const [showCodeDrawer, setShowCodeDrawer] = useState(true);

  const current = FLOW_STEPS[currentIndex];
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === FLOW_STEPS.length - 1;

  function goToStep(idx) {
    setCurrentIndex(idx);
    setIsPaused(false);
    setReplayKey((k) => k + 1);
  }

  function goPrev() {
    if (!isFirst) goToStep(currentIndex - 1);
  }

  function goNext() {
    if (!isLast) goToStep(currentIndex + 1);
  }

  function handleReplay() {
    setIsPaused(false);
    setReplayKey((k) => k + 1);
  }

  function handleTogglePause() {
    setIsPaused((prev) => !prev);
  }

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentIndex((prev) => {
          const next = Math.min(FLOW_STEPS.length - 1, prev + 1);
          if (next !== prev) {
            setIsPaused(false);
            setReplayKey((k) => k + 1);
          }
          return next;
        });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentIndex((prev) => {
          const next = Math.max(0, prev - 1);
          if (next !== prev) {
            setIsPaused(false);
            setReplayKey((k) => k + 1);
          }
          return next;
        });
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        setIsPaused(false);
        setReplayKey((k) => k + 1);
      } else if (e.code === 'Space') {
        e.preventDefault();
        setIsPaused((prev) => !prev);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  function handleCopyCommand() {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(current.command);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="dts-shell">
      {/* Main Interactive Stage Column */}
      <div className="dts-main-col">
        {/* Lesson Banner */}
        <div className="dts-lesson-header">
          <div className="dts-header-copy">
            <div className="dts-breadcrumb">Week 2 Template Repo / Observe Live Product Vault</div>
            <h2 className="dts-title">Restaurant Kitchen Flow: How This App Connects</h2>
            <p className="dts-subtitle">
              Trace the exact files running in <strong>Live Product Vault</strong> (<code>categories</code> + <code>products</code>) from MySQL to React—then clone &amp; extend for the TLA!
            </p>
          </div>
          <div className="dts-meta-pills">
            <span className="dts-pill dts-pill-amber">Template Repo</span>
            <span className="dts-pill dts-pill-green">Live Code</span>
            <span className="dts-pill dts-pill-purple">8 steps</span>
          </div>
        </div>

        {/* Metrics + Replay / Pause Controls */}
        <div className="dts-toolbar">
          <div className="dts-metric-group">
            <div className="dts-metric-card">
              <span className="dts-metric-label">MYSQL TABLES</span>
              <strong className="dts-metric-val">{current.metrics.table}</strong>
            </div>
            <div className="dts-metric-card">
              <span className="dts-metric-label">SEEDED ROWS</span>
              <strong className="dts-metric-val">{current.metrics.rows}</strong>
            </div>
            <div className="dts-metric-card">
              <span className="dts-metric-label">LARAVEL API</span>
              <strong className="dts-metric-val">{current.metrics.endpoint}</strong>
            </div>
            <div className="dts-metric-card">
              <span className="dts-metric-label">REACT UI</span>
              <strong className="dts-metric-val">{current.metrics.ui}</strong>
            </div>
          </div>

          <div className="dts-anim-controls">
            <button type="button" className="dts-ink-btn" onClick={handleReplay}>
              ↺ Replay
            </button>
            <button
              type="button"
              className={`dts-ink-btn ${isPaused ? 'dts-ink-btn-active' : ''}`}
              onClick={handleTogglePause}
            >
              {isPaused ? '▶ Resume' : '⏸ Pause'}
            </button>
          </div>
        </div>

        {/* Animated Illustrated Restaurant Kitchen Canvas */}
        <KitchenCanvas
          step={current.step}
          isPaused={isPaused}
          replayKey={replayKey}
        />

        {/* Horizontal Stepper ("IN THIS WALKTHROUGH") */}
        <div className="dts-stepper-box">
          <div className="dts-stepper-top">
            <span className="dts-stepper-heading">IN THIS TEMPLATE REPO</span>
            <span className="dts-stepper-count">
              Step {current.step} of {FLOW_STEPS.length}
            </span>
          </div>

          <div className="dts-stepper-rail" role="tablist" aria-label="Simulation Steps">
            {FLOW_STEPS.map((item, idx) => {
              const status =
                idx === currentIndex
                  ? 'dts-step-current'
                  : idx < currentIndex
                    ? 'dts-step-done'
                    : 'dts-step-todo';
              return (
                <button
                  key={item.step}
                  type="button"
                  role="tab"
                  aria-selected={idx === currentIndex}
                  className={`dts-step-item ${status}`}
                  onClick={() => goToStep(idx)}
                >
                  <span className="dts-step-dot">
                    {idx < currentIndex ? '✓' : item.step}
                  </span>
                  <span className="dts-step-name">{item.shortTitle}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Folder Path + Real Repo Code Blueprint Drawer */}
        <div className="dts-code-drawer">
          <div className="dts-drawer-head">
            <div className="dts-drawer-path-wrap">
              <span className="dts-drawer-label">REPO FILE PATH:</span>
              <code className="dts-drawer-path">{current.folderPath}</code>
            </div>
            <button
              type="button"
              className="dts-ink-btn dts-ink-btn-sm"
              onClick={() => setShowCodeDrawer((prev) => !prev)}
            >
              {showCodeDrawer ? 'Hide Code & Tree' : 'Show Code & Tree'}
            </button>
          </div>

          {showCodeDrawer && (
            <div className="dts-drawer-grid">
              <div className="dts-drawer-left">
                <div className="dts-sub-head">Folder Tree</div>
                <pre className="folder-tree">{current.treeLines.join('\n')}</pre>

                <div className="dts-sub-head-row">
                  <span className="dts-sub-head">Terminal Command</span>
                  <button
                    type="button"
                    className="dts-ink-btn dts-ink-btn-xs"
                    onClick={handleCopyCommand}
                  >
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <pre className="cmd-box">{current.command}</pre>
              </div>

              <div className="dts-drawer-right">
                <div className="code-panel">
                  <div className="code-panel-header">
                    <span>Actual Code in This Repo</span>
                    <code>{current.codeTitle}</code>
                  </div>
                  <pre className="code-panel-pre">{current.code}</pre>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Sticky Explainer Sidebar */}
      <aside key={current.step} className="dts-sidebar step-animate-in">
        <div className="dts-side-card">
          <div className="dts-side-top">
            <span className="dts-step-kicker">
              STEP {current.step} / {FLOW_STEPS.length}
            </span>
            <span className={`dts-tag dts-tag-${current.tagTone}`}>
              {current.tag}
            </span>
          </div>

          <div className="dts-analogy-kicker">🍽 {current.analogyTitle}</div>
          <h3 className="dts-side-headline">{current.headline}</h3>
          <p className="dts-side-body">{current.story}</p>

          <div className="dts-key-idea">
            <span className="dts-key-idea-label">✦ KEY IDEA</span>
            <p>{current.keyIdea}</p>
          </div>

          <div className="dts-checkpoint">
            <span className="dts-checkpoint-label">✓ OBSERVE &amp; VERIFY</span>
            <p>{current.checkpoint}</p>
          </div>

          <div className="dts-side-nav">
            <button
              type="button"
              className="dts-nav-back"
              onClick={goPrev}
              disabled={isFirst}
            >
              ← Back
            </button>
            {isLast && onOpenLiveVault ? (
              <button
                type="button"
                className="dts-nav-next"
                onClick={onOpenLiveVault}
              >
                Open Live Product Vault →
              </button>
            ) : (
              <button
                type="button"
                className="dts-nav-next"
                onClick={goNext}
                disabled={isLast}
              >
                Next: {FLOW_STEPS[currentIndex + 1]?.shortTitle} →
              </button>
            )}
          </div>

          <div className="dts-shortcuts">
            <kbd>←</kbd> <kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> pause
          </div>
        </div>

        {/* Student Template Checklist */}
        <div className="dts-checklist-card">
          <div className="dts-checklist-title">OBSERVE → THEN MODIFY (TLA)</div>
          <ul className="dts-checklist">
            {FLOW_STEPS.map((item, idx) => (
              <li
                key={item.step}
                className={idx <= currentIndex ? 'dts-check-done' : ''}
                onClick={() => goToStep(idx)}
              >
                <span className="dts-checkbox">
                  {idx < currentIndex ? '✓' : idx === currentIndex ? '●' : ''}
                </span>
                <span>
                  {item.step}. {item.analogyTitle} ({item.shortTitle})
                </span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
