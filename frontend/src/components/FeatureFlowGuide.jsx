import { useEffect, useState } from 'react';
import KitchenCanvas from './KitchenCanvas';

/**
 * FeatureFlowGuide — Interactive Step-by-Step Animated Lecture Stage
 * Styled after designed-to-scale.vercel.app for maximum classroom clarity.
 *
 * Keyboard Shortcuts:
 *   ← / →  : Previous / Next Step
 *   R      : Replay current step animation
 *   Space  : Pause / Resume animation
 */
const FLOW_STEPS = [
  {
    step: 1,
    tag: 'BLUEPRINT',
    tagTone: 'blue',
    shortTitle: 'Migration',
    analogyTitle: 'Kitchen Blueprint',
    headline: 'Draw the table blueprint first',
    story:
      'Before storing a single supplier in MySQL (The Pantry Vault), Laravel draws a version-controlled blueprint. One Artisan command creates the Model, Migration, and Factory together.',
    keyIdea:
      'Never create tables manually in phpMyAdmin or Workbench! Migrations let every teammate rebuild the exact same database with one command.',
    folderPath: 'backend/database/migrations/xxxx_create_suppliers_table.php',
    treeLines: [
      'backend/',
      '  └─ database/',
      '      └─ migrations/',
      '          └─ 2026_xx_xx_create_suppliers_table.php  ◀ EDIT HERE',
    ],
    command: 'php artisan make:model Supplier -mf',
    codeTitle: 'database/migrations/*_create_suppliers_table.php',
    code: `Schema::create('suppliers', function (Blueprint $table) {
    $table->id();
    $table->string('company_name', 120);
    $table->string('contact_email', 120)->unique();
    $table->string('city', 80);
    $table->timestamps();
});`,
    checkpoint: 'Confirm down() calls Schema::dropIfExists("suppliers").',
    metrics: { table: 'suppliers (draft)', rows: '0', endpoint: '—', ui: 'Not wired' },
  },
  {
    step: 2,
    tag: 'ORM MODEL',
    tagTone: 'purple',
    shortTitle: 'Model',
    analogyTitle: 'The Pantry Manager',
    headline: 'Hire the Pantry Manager ($fillable)',
    story:
      'Your Eloquent Model (`Supplier.php`) translates PHP calls into safe parameterized SQL. Adding `$fillable` whitelists which columns are safe to mass-assign via `Supplier::create()`.',
    keyIdea:
      'Without `$fillable`, Laravel throws a MassAssignmentException to protect your database from unexpected fields sent in a POST request.',
    folderPath: 'backend/app/Models/Supplier.php',
    treeLines: [
      'backend/',
      '  └─ app/',
      '      └─ Models/',
      '          ├─ Category.php',
      '          ├─ Product.php',
      '          └─ Supplier.php  ◀ EDIT HERE',
    ],
    command: '# Generated in Step 1 by: php artisan make:model Supplier -mf',
    codeTitle: 'app/Models/Supplier.php',
    code: `class Supplier extends Model
{
    use HasFactory;

    // Whitelist columns allowed for Supplier::create($data)
    protected $fillable = ['company_name', 'contact_email', 'city'];
}`,
    checkpoint: 'Match every column name in $fillable to your migration spelling.',
    metrics: { table: 'suppliers (draft)', rows: '0', endpoint: '—', ui: 'Not wired' },
  },
  {
    step: 3,
    tag: 'SEEDING',
    tagTone: 'green',
    shortTitle: 'Seed MySQL',
    analogyTitle: 'Staging Furniture',
    headline: 'Fill the Pantry with 10 staging rows',
    story:
      'Instead of typing fake rows by hand in MySQL Workbench, `SupplierFactory` generates 10 realistic suppliers and `migrate:fresh --seed` builds the table cleanly in ~2 seconds.',
    keyIdea:
      'Seeders are Move-In Essentials (fixed categories). Factories are Staging Furniture (bulk fake rows for instant testing and demos).',
    folderPath: 'backend/database/factories/SupplierFactory.php + DatabaseSeeder.php',
    treeLines: [
      'backend/',
      '  └─ database/',
      '      ├─ factories/SupplierFactory.php  ◀ EDIT HERE',
      '      └─ seeders/DatabaseSeeder.php     ◀ CALL FACTORY HERE',
    ],
    command: 'php artisan migrate:fresh --seed',
    codeTitle: 'SupplierFactory.php & DatabaseSeeder.php',
    code: `// SupplierFactory.php -> definition()
return [
    'company_name'  => fake()->company(),
    'contact_email' => fake()->unique()->companyEmail(),
    'city'          => fake()->city(),
];

// DatabaseSeeder.php -> run()
\\App\\Models\\Supplier::factory()->count(10)->create();`,
    checkpoint: 'Run SELECT * FROM suppliers; in Workbench / DB Client → 10 rows live!',
    metrics: { table: 'suppliers ✓', rows: '10 rows', endpoint: '—', ui: 'Not wired' },
  },
  {
    step: 4,
    tag: 'GUARD 422',
    tagTone: 'red',
    shortTitle: 'Controller',
    analogyTitle: 'The Head Chef',
    headline: 'Head Chef validates before cooking',
    story:
      'Notice the red `422 Blocked!` animation: `$request->validate()` inspects incoming ingredients BEFORE touching MySQL. Valid orders save via Eloquent and return `201 Created` JSON.',
    keyIdea:
      'Validation belongs on the backend! Even if someone disables browser form validation, Laravel protects MySQL automatically with HTTP 422.',
    folderPath: 'backend/app/Http/Controllers/SupplierController.php',
    treeLines: [
      'backend/',
      '  └─ app/',
      '      └─ Http/',
      '          └─ Controllers/',
      '              ├─ ProductController.php',
      '              └─ SupplierController.php  ◀ CREATE & EDIT',
    ],
    command: 'php artisan make:controller SupplierController --api',
    codeTitle: 'app/Http/Controllers/SupplierController.php',
    code: `public function index() {
    return response()->json(Supplier::latest()->get(), 200);
}

public function store(Request $request) {
    $data = $request->validate([
        'company_name'  => 'required|string|max:120',
        'contact_email' => 'required|email|unique:suppliers,contact_email',
        'city'          => 'required|string|max:80',
    ]);
    return response()->json(Supplier::create($data), 201);
}`,
    checkpoint: 'Import `use App\\Models\\Supplier;` at the top of SupplierController.php.',
    metrics: { table: 'suppliers ✓', rows: '10 rows', endpoint: 'Controller ready', ui: 'Not wired' },
  },
  {
    step: 5,
    tag: 'ROUTING',
    tagTone: 'blue',
    shortTitle: 'API Route',
    analogyTitle: 'The Receptionist',
    headline: 'Give the Receptionist the new extension',
    story:
      'Registering `Route::apiResource("suppliers", SupplierController::class)` tells the Receptionist (`routes/api.php`) how to dispatch `GET` and `POST /api/suppliers` to the Head Chef.',
    keyIdea:
      'Every route inside `routes/api.php` automatically gets the `/api` prefix. Always verify with `php artisan route:list --path=api`.',
    folderPath: 'backend/routes/api.php',
    treeLines: [
      'backend/',
      '  └─ routes/',
      '      ├─ web.php',
      '      └─ api.php  ◀ REGISTER ROUTE HERE',
    ],
    command: 'php artisan route:list --path=api',
    codeTitle: 'routes/api.php',
    code: `use App\\Http\\Controllers\\SupplierController;

Route::get('/categories', [CategoryController::class, 'index']);
Route::apiResource('products', ProductController::class);
Route::apiResource('suppliers', SupplierController::class); // ◀ NEW`,
    checkpoint: 'Verify `GET api/suppliers` & `POST api/suppliers` appear in route:list.',
    metrics: { table: 'suppliers ✓', rows: '10 rows', endpoint: '/api/suppliers ✓', ui: 'Not wired' },
  },
  {
    step: 6,
    tag: 'HTTP BRIDGE',
    tagTone: 'amber',
    shortTitle: 'Axios Bridge',
    analogyTitle: 'The Waiter',
    headline: 'Reuse the Waiter (Zero extra setup!)',
    story:
      'Watch the golden JSON packet cross from `:5173` to `:8000`! Because `axiosClient.js` already targets `http://127.0.0.1:8000/api` and CORS allows `:5173`, new pages reuse it immediately.',
    keyIdea:
      'React (Dining Room) NEVER opens a MySQL socket. All reads and writes travel through Axios as lightweight HTTP/JSON requests.',
    folderPath: 'frontend/src/api/axiosClient.js',
    treeLines: [
      'frontend/',
      '  └─ src/',
      '      └─ api/',
      '          └─ axiosClient.js  ◀ ALREADY CONFIGURED!',
    ],
    command: '# Zero install needed — import axiosClient in SuppliersPage.jsx',
    codeTitle: 'Calling Laravel from any React component',
    code: `import axiosClient from '../api/axiosClient';

// Read live MySQL rows -> 200 OK JSON
const res = await axiosClient.get('/suppliers');

// Insert new row -> 201 Created (or 422 on invalid input)
await axiosClient.post('/suppliers', { company_name, contact_email, city });`,
    checkpoint: 'Confirm `php artisan serve` runs on http://127.0.0.1:8000 (not localhost).',
    metrics: { table: 'suppliers ✓', rows: '10 rows', endpoint: '/api/suppliers ✓', ui: 'Bridge ready' },
  },
  {
    step: 7,
    tag: 'REACT UI',
    tagTone: 'blue',
    shortTitle: 'React Page',
    analogyTitle: 'New Dining Room Section',
    headline: 'Build the new Suppliers page component',
    story:
      'Create `SuppliersPage.jsx` in React. On mount, `useEffect` requests live rows from Laravel and renders the Plated JSON Dish (`200 OK`) inside the table—with zero mock JSON!',
    keyIdea:
      'Put `noValidate` on the demo `<form>` so empty or invalid emails reach Laravel and render the real `422 Unprocessable Entity` error bag.',
    folderPath: 'frontend/src/components/SuppliersPage.jsx',
    treeLines: [
      'frontend/',
      '  └─ src/',
      '      └─ components/',
      '          ├─ ProductForm.jsx',
      '          ├─ ProductTable.jsx',
      '          └─ SuppliersPage.jsx  ◀ CREATE NEW FILE',
    ],
    command: '# Create frontend/src/components/SuppliersPage.jsx (starter code in TLA)',
    codeTitle: 'frontend/src/components/SuppliersPage.jsx (Core Pattern)',
    code: `export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState([]);

  useEffect(() => {
    axiosClient.get('/suppliers').then((res) => setSuppliers(res.data));
  }, []);

  // Render Add Supplier form (POST /suppliers) + Live Table
}`,
    checkpoint: 'Initial state starts empty `useState([])` — 100% live MySQL rows.',
    metrics: { table: 'suppliers ✓', rows: '10 rows', endpoint: '/api/suppliers ✓', ui: 'Page built' },
  },
  {
    step: 8,
    tag: 'F5 PROOF',
    tagTone: 'green',
    shortTitle: 'Wire & F5 Test',
    analogyTitle: 'Full 3-Tier Loop Live!',
    headline: 'Wire App.jsx & run the F5 Persistence Test',
    story:
      'Add a Suppliers button in `App.jsx` to switch pages. Watch the entire Restaurant Kitchen animate in sync: submit a new supplier (`201 Created`), hit **F5**, and prove it survives in MySQL!',
    keyIdea:
      'Unlike Web Dev 1 `mockData.json` that vanished on refresh, your new row lives permanently in Tier 3 (`webdev2_app.suppliers`).',
    folderPath: 'frontend/src/App.jsx',
    treeLines: [
      'frontend/',
      '  └─ src/',
      '      ├─ components/SuppliersPage.jsx',
      '      └─ App.jsx  ◀ ADD SUPPLIERS TAB HERE',
    ],
    command: 'npm run dev   # Open :5173 → Suppliers → Add → Press F5!',
    codeTitle: 'frontend/src/App.jsx',
    code: `import SuppliersPage from './components/SuppliersPage';

// Add a "Suppliers" tab button in .view-switcher:
<button onClick={() => setActiveView('suppliers')}>Suppliers</button>

// Render inside <main>:
{activeView === 'suppliers' && <SuppliersPage />}`,
    checkpoint: 'Final Proof: Invalid email → 422; Valid supplier → 201 + survives F5 + in MySQL!',
    metrics: { table: 'suppliers ✓', rows: '10+ live', endpoint: '200 / 201 / 422', ui: 'Full Loop ✓' },
  },
];

export default function FeatureFlowGuide() {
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

  // Keyboard shortcuts matching designed-to-scale: ← → step, R replay, Space pause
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
      {/* Main Interactive Stage Column (Left / Center) */}
      <div className="dts-main-col">
        {/* Editorial Lesson Header */}
        <div className="dts-lesson-header">
          <div>
            <div className="dts-breadcrumb">Week 2 / Full-Stack Architecture Simulation</div>
            <h2 className="dts-title">Restaurant Kitchen Flow: Table → Frontend Page</h2>
            <p className="dts-subtitle">
              Watch how a brand-new <code>suppliers</code> MySQL table connects step-by-step to a live React page.
            </p>
          </div>
          <div className="dts-meta-pills">
            <span className="dts-pill dts-pill-amber">~15 min demo</span>
            <span className="dts-pill dts-pill-green">Beginner</span>
            <span className="dts-pill dts-pill-purple">8 steps</span>
          </div>
        </div>

        {/* Live Metrics + Replay / Pause Controls Strip */}
        <div className="dts-toolbar">
          <div className="dts-metric-group">
            <div className="dts-metric-card">
              <span className="dts-metric-label">MYSQL TABLE</span>
              <strong className="dts-metric-val">{current.metrics.table}</strong>
            </div>
            <div className="dts-metric-card">
              <span className="dts-metric-label">ROWS</span>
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

        {/* Bottom Horizontal Stepper ("IN THIS LESSON") */}
        <div className="dts-stepper-box">
          <div className="dts-stepper-top">
            <span className="dts-stepper-heading">IN THIS WALKTHROUGH</span>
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

        {/* Exact Folder Path + Code Blueprint Drawer directly below canvas */}
        <div className="dts-code-drawer">
          <div className="dts-drawer-head">
            <div className="dts-drawer-path-wrap">
              <span className="dts-drawer-label">FILE PATH:</span>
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
                    <span>Code Blueprint</span>
                    <code>{current.codeTitle}</code>
                  </div>
                  <pre className="code-panel-pre">{current.code}</pre>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Sticky Explainer Sidebar (Designed-to-Scale style) */}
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

          {/* Lavender Key Idea Callout */}
          <div className="dts-key-idea">
            <span className="dts-key-idea-label">✦ KEY IDEA</span>
            <p>{current.keyIdea}</p>
          </div>

          {/* Green Checkpoint Box */}
          <div className="dts-checkpoint">
            <span className="dts-checkpoint-label">✓ VERIFY BEFORE NEXT STEP</span>
            <p>{current.checkpoint}</p>
          </div>

          {/* Back / Next Controls */}
          <div className="dts-side-nav">
            <button
              type="button"
              className="dts-nav-back"
              onClick={goPrev}
              disabled={isFirst}
            >
              ← Back
            </button>
            <button
              type="button"
              className="dts-nav-next"
              onClick={goNext}
              disabled={isLast}
            >
              {isLast
                ? 'Done! All 8 Steps ✓'
                : `Next: ${FLOW_STEPS[currentIndex + 1].shortTitle} →`}
            </button>
          </div>

          <div className="dts-shortcuts">
            <kbd>←</kbd> <kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> pause
          </div>
        </div>

        {/* Bottom-Right Live Progress Checklist ("YOU'LL BUILD") */}
        <div className="dts-checklist-card">
          <div className="dts-checklist-title">YOU&apos;LL BUILD IN THE TLA</div>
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
