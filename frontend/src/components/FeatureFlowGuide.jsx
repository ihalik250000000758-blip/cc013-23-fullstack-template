import { useEffect, useState } from 'react';
import KitchenCanvas from './KitchenCanvas';

/**
 * FeatureFlowGuide — Interactive 9-Step Architecture & Full CRUD Simulator
 *
 * Maps the EXACT files running in Live Product Vault (`categories` + `products`)
 * across Create (POST), Read (GET), Update (PUT), and Delete (DELETE),
 * preparing students for both Week 3 Individual & Group TLAs.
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
    metrics: { table: 'categories + products', rows: '0', endpoint: '—', crud: 'Schema' },
  },
  {
    step: 2,
    tag: 'ORM MODEL',
    tagTone: 'purple',
    shortTitle: 'Models',
    analogyTitle: 'The Pantry Manager',
    headline: 'Whitelist columns & link 1:N relations',
    story:
      'In `app/Models/`, `Category.php` defines `hasMany(Product::class)` and `Product.php` defines `belongsTo(Category::class)` plus `$fillable` so `Product::create()` and `$product->update()` work safely.',
    keyIdea:
      'Eloquent Models translate PHP into parameterized SQL—supporting all 4 CRUD operations (`create`, `get`, `update`, `delete`) safely.',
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
    metrics: { table: 'categories + products', rows: '0', endpoint: '—', crud: 'ORM Ready' },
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
      'Run `php artisan migrate:fresh --seed` anytime to reset your database cleanly in ~2 seconds during demos or lab tests.',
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
    metrics: { table: 'categories + products', rows: '3 + 25 rows', endpoint: '—', crud: 'Seeded' },
  },
  {
    step: 4,
    tag: 'GUARD 422',
    tagTone: 'red',
    shortTitle: 'Controllers',
    analogyTitle: 'The Head Chef (C·R·U·D)',
    headline: 'Validate bad input (422) & handle all CRUD',
    story:
      'Watch the red `422 Blocked!` bounce-back: `ProductController` validates ingredients BEFORE touching MySQL. Notice it already includes `index` (Read), `store` (Create), `update` (Update), and `destroy` (Delete)!',
    keyIdea:
      'Route Model Binding (`Product $product`) automatically fetches the row by `{product}` ID—or returns `404 Not Found` if it does not exist.',
    folderPath: 'backend/app/Http/Controllers/ProductController.php & CategoryController.php',
    treeLines: [
      'backend/',
      '  └─ app/Http/Controllers/',
      '      ├─ CategoryController.php  ◀ GET /api/categories',
      '      └─ ProductController.php   ◀ index · store · show · update · destroy',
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
    return response()->json(Product::create($data)->load('category'), 201);
}`,
    checkpoint:
      'Open `ProductController.php` and notice `update()` and `destroy()` are ready for Week 3 Group Full CRUD!',
    metrics: { table: 'categories + products', rows: '3 + 25 rows', endpoint: 'Controllers ✓', crud: 'C · R · U · D' },
  },
  {
    step: 5,
    tag: 'ROUTING',
    tagTone: 'blue',
    shortTitle: 'API Routes',
    analogyTitle: 'The Receptionist / Switchboard',
    headline: 'One apiResource wires all 4 CRUD verbs',
    story:
      '`Route::apiResource("products", ProductController::class)` automatically registers `GET` (Read), `POST` (Create), `PUT/PATCH` (Update), and `DELETE` (Delete) in one line!',
    keyIdea:
      'Every route inside `routes/api.php` gets the `/api` prefix and JSON exception handling automatically from `bootstrap/app.php`.',
    folderPath: 'backend/routes/api.php',
    treeLines: [
      'backend/',
      '  ├─ bootstrap/app.php   ◀ Wires api.php into Laravel',
      '  └─ routes/api.php      ◀ 6 RESTful CRUD endpoints',
    ],
    command: 'php artisan route:list --path=api',
    codeTitle: 'routes/api.php (Live Code — Full CRUD Endpoints)',
    code: `Route::get('/categories', [CategoryController::class, 'index']);
Route::apiResource('products', ProductController::class);

// Generates:
// GET    /api/products           -> index()   (Read all)
// POST   /api/products           -> store()   (Create)
// PUT    /api/products/{product} -> update()  (Update)
// DELETE /api/products/{product} -> destroy() (Delete)`,
    checkpoint:
      'Run `php artisan route:list --path=api` → confirms GET, POST, PUT/PATCH, and DELETE.',
    metrics: { table: 'categories + products', rows: '3 + 25 rows', endpoint: '6 REST routes', crud: 'C · R · U · D' },
  },
  {
    step: 6,
    tag: 'HTTP BRIDGE',
    tagTone: 'amber',
    shortTitle: 'Axios Bridge',
    analogyTitle: 'The Waiter (4 HTTP Verbs)',
    headline: 'Shared Axios client carries all 4 CRUD verbs',
    story:
      '`frontend/src/api/axiosClient.js` connects React (`:5173`) to Laravel (`:8000/api`) with CORS enabled and automatically times `GET`, `POST`, `PUT`, and `DELETE` requests for `LifecycleTracer`.',
    keyIdea:
      'React never touches MySQL directly—every Create, Read, Update, or Delete travels through `axiosClient` as HTTP/JSON.',
    folderPath: 'frontend/src/api/axiosClient.js & backend/config/cors.php',
    treeLines: [
      'frontend/',
      '  ├─ .env                        ◀ VITE_API_BASE_URL=:8000/api',
      '  └─ src/api/axiosClient.js      ◀ get · post · put · delete',
    ],
    command: '# Inspect frontend/src/api/axiosClient.js and backend/config/cors.php',
    codeTitle: 'All 4 Full CRUD calls using axiosClient.js',
    code: `await axiosClient.get('/products');                    // READ   (200 OK)
await axiosClient.post('/products', payload);          // CREATE (201 Created)
await axiosClient.put(\`/products/\${id}\`, updatedData);  // UPDATE (200 OK)
await axiosClient.delete(\`/products/\${id}\`);            // DELETE (200 OK)`,
    checkpoint:
      'Confirm `php artisan serve` runs on http://127.0.0.1:8000 so CORS matches :5173.',
    metrics: { table: 'categories + products', rows: '3 + 25 rows', endpoint: 'CORS OK ✓', crud: 'GET·POST·PUT·DEL' },
  },
  {
    step: 7,
    tag: 'READ + CREATE',
    tagTone: 'blue',
    shortTitle: 'React C & R',
    analogyTitle: 'The Dining Room (Browse & Order)',
    headline: 'Read live rows & Create new ones in React',
    story:
      '`ProductTable.jsx` renders live MySQL rows from `GET /api/products` with `.filter()` pills. `ProductForm.jsx` sends `POST /api/products` (`noValidate` lets `422` validation errors show right under the form!).',
    keyIdea:
      'Zero `mockData.json`! State starts empty `useState([])` and hydrates directly from Laravel’s live JSON response.',
    folderPath: 'frontend/src/components/ProductForm.jsx & ProductTable.jsx',
    treeLines: [
      'frontend/',
      '  └─ src/components/',
      '      ├─ LifecycleTracer.jsx  ◀ Live HTTP status & JSON viewer',
      '      ├─ ProductForm.jsx      ◀ CREATE (POST /api/products)',
      '      └─ ProductTable.jsx     ◀ READ (GET /api/products + .filter())',
    ],
    command: '# Inspect ProductForm.jsx and ProductTable.jsx in VS Code',
    codeTitle: 'frontend/src/components/ProductForm.jsx (Create Flow)',
    code: `const response = await axiosClient.post('/products', {
  category_id: categoryId === '' ? '' : Number(categoryId),
  name,
  price,
  stock,
});
// 201 Created -> setProducts((prev) => [response.data, ...prev]);
// 422 Error   -> display response.data.errors beneath form`,
    checkpoint:
      'Switch to Live Product Vault and test both empty submit (422) and valid submit (201).',
    metrics: { table: 'categories + products', rows: '3 + 25 rows', endpoint: 'GET + POST', crud: 'C · R Live ✓' },
  },
  {
    step: 8,
    tag: 'FULL CRUD (U·D)',
    tagTone: 'purple',
    shortTitle: 'Update & Delete',
    analogyTitle: 'Modify Order & Cancel Dish (Group TLA)',
    headline: 'Complete Full CRUD: Update (PUT) & Delete (DELETE)',
    story:
      'Your backend `ProductController` ALREADY has working `update()` (`PUT /api/products/{id}`) and `destroy()` (`DELETE /api/products/{id}`) endpoints! In **TLA 4 (Group)**, your existing group wires Edit & Delete controls in React.',
    keyIdea:
      'After `PUT` succeeds, update React state with `.map(p => p.id === updated.id ? updated : p)`. After `DELETE` succeeds, remove it with `.filter(p => p.id !== id)`.',
    folderPath: 'backend/app/Http/Controllers/ProductController.php + frontend/src/components/ProductTable.jsx',
    treeLines: [
      'Full CRUD Wiring (TLA 4 Group Lab):',
      '  ├─ backend/.../ProductController.php  ◀ update() & destroy() READY',
      '  └─ frontend/.../ProductTable.jsx      ◀ Add Edit Modal & Delete Button',
    ],
    command: '# Follow TLA_4_Group_Full_CRUD.docx (.md) to implement Edit & Delete UI!',
    codeTitle: 'Full CRUD React + Laravel Pattern (PUT & DELETE)',
    code: `// UPDATE (PUT /api/products/{id}) -> returns 200 OK updated JSON
const res = await axiosClient.put(\`/products/\${id}\`, { name, price, stock });
setProducts((prev) => prev.map((p) => (p.id === id ? res.data : p)));

// DELETE (DELETE /api/products/{id}) -> returns 200 OK confirmation
await axiosClient.delete(\`/products/\${id}\`);
setProducts((prev) => prev.filter((p) => p.id !== id));`,
    checkpoint:
      'Press F5 after editing or deleting a row — changes must persist in MySQL Workbench!',
    metrics: { table: 'categories + products', rows: 'Live Mutations', endpoint: 'PUT + DELETE', crud: 'FULL C·R·U·D ✓' },
  },
  {
    step: 9,
    tag: 'WEEK 3 TLAs',
    tagTone: 'green',
    shortTitle: 'F5 & Week 3',
    analogyTitle: 'Observe → Clone → Build!',
    headline: 'Run the F5 Test, then launch Week 3 TLAs',
    story:
      'Test **Live Product Vault** first (Add → F5 → verify in MySQL). Then apply this exact architecture to your two worksheets: **TLA 3 (Individual)** (Add `Suppliers` table & page) and **TLA 4 (Group)** (Full CRUD: Create, Read, Update, Delete)!',
    keyIdea:
      'Always verify `git status` before pushing: `.env`, `vendor/`, and `node_modules/` must NEVER be committed (IT & Security Etiquette).',
    folderPath: 'TLA_3_Individual_Add_Supplier.docx & TLA_4_Group_Full_CRUD.docx',
    treeLines: [
      'cc013-23-fullstack-template/',
      '  ├─ TLA_3_Individual_Add_Supplier.docx (.md)  ◀ TLA 3 Individual',
      '  └─ TLA_4_Group_Full_CRUD.docx (.md)          ◀ TLA 4 Group Full CRUD',
    ],
    command: 'php artisan serve   # Terminal 1  |  npm run dev   # Terminal 2',
    codeTitle: 'TLA 3 & TLA 4 Roadmap',
    code: `// 1. Observe: Live Product Vault + Architecture Simulator (Steps 1–9)
// 2. TLA 3 (Individual):
//    Build \`suppliers\` table + GET/POST API + SuppliersPage.jsx + F5 Test
// 3. TLA 4 (Group):
//    Build FULL CRUD (Create, Read, Update, Delete) with 422 Guard & F5 Test`,
    checkpoint:
      'Click "Open Live Product Vault" to test the live app before starting TLA 3 & TLA 4!',
    metrics: { table: 'webdev2_app ✓', rows: '25+ live', endpoint: 'All 4 Verbs', crud: 'FULL CRUD ✓' },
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
            <div className="dts-breadcrumb">Template Repo / Observe Live Product Vault &amp; Full CRUD</div>
            <h2 className="dts-title">Restaurant Kitchen Flow: End-to-End Full CRUD</h2>
            <p className="dts-subtitle">
              Trace the exact files running in <strong>Live Product Vault</strong> (<code>categories</code> + <code>products</code>) across <strong>Create, Read, Update &amp; Delete</strong>—then build your Week 3 Individual &amp; Group TLAs!
            </p>
          </div>
          <div className="dts-meta-pills">
            <span className="dts-pill dts-pill-amber">Template Repo</span>
            <span className="dts-pill dts-pill-green">Full CRUD</span>
            <span className="dts-pill dts-pill-purple">9 steps</span>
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
              <span className="dts-metric-label">CRUD SCOPE</span>
              <strong className="dts-metric-val">{current.metrics.crud}</strong>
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

        {/* Horizontal Stepper ("IN THIS TEMPLATE REPO") */}
        <div className="dts-stepper-box">
          <div className="dts-stepper-top">
            <span className="dts-stepper-heading">IN THIS TEMPLATE REPO (FULL CRUD)</span>
            <span className="dts-stepper-count">
              Step {current.step} of {FLOW_STEPS.length}
            </span>
          </div>

          <div className="dts-stepper-rail dts-stepper-rail-9" role="tablist" aria-label="Simulation Steps">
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
          <div className="dts-checklist-title">OBSERVE → THEN BUILD WEEK 3 TLAs</div>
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
