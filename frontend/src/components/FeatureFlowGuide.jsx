import { useEffect, useState } from 'react';

/**
 * FeatureFlowGuide — Interactive Animated Step-by-Step Lecture Simulator
 *
 * Demonstrates the exact 8-step journey from creating a new MySQL table
 * (`suppliers`) all the way to displaying a new live React page on :5173,
 * mapped directly to our Restaurant Kitchen (3-Tier MVC) analogy.
 *
 * Supports: Previous / Next buttons, Keyboard Left/Right arrows,
 * Auto-Play mode, clickable step timeline, and one-click command copy.
 */
const FLOW_STEPS = [
  {
    step: 1,
    tier: 'tier3',
    tierLabel: 'Tier 3 + Tier 2 Blueprint',
    analogyTitle: 'Kitchen Blueprint',
    analogyRole: 'Database Migration',
    shortTitle: 'Migration',
    headline: 'Step 1: Design the New Table Blueprint (Migration)',
    folderPath: 'backend/database/migrations/xxxx_create_suppliers_table.php',
    treeLines: [
      'backend/',
      '  └─ database/',
      '      └─ migrations/',
      '          └─ 2026_xx_xx_create_suppliers_table.php  ◀ EDIT HERE',
    ],
    command: 'php artisan make:model Supplier -mf',
    story:
      'Before storing any new ingredients in the Pantry (MySQL), the architect draws a blueprint. One Artisan command generates the Model, Migration, and Factory together.',
    codeTitle: 'database/migrations/*_create_suppliers_table.php',
    code: `Schema::create('suppliers', function (Blueprint $table) {
    $table->id();
    $table->string('company_name', 120);
    $table->string('contact_email', 120)->unique();
    $table->string('city', 80);
    $table->timestamps();
});`,
    handoffFrom: 'Instructor / Feature Requirement ("We need to track Suppliers")',
    handoffTo: 'Step 2: Supplier Model (Pantry Manager) maps to this exact table',
    checkpoint:
      'Confirm the migration file exists in backend/database/migrations/ before running migrate.',
    activePacket: 'blueprint',
  },
  {
    step: 2,
    tier: 'tier2',
    tierLabel: 'Tier 2: Laravel Kitchen',
    analogyTitle: 'The Pantry Manager',
    analogyRole: 'Eloquent Model',
    shortTitle: 'Model',
    headline: 'Step 2: Whitelist Columns in the Eloquent Model',
    folderPath: 'backend/app/Models/Supplier.php',
    treeLines: [
      'backend/',
      '  └─ app/',
      '      └─ Models/',
      '          ├─ Category.php',
      '          ├─ Product.php',
      '          └─ Supplier.php  ◀ EDIT HERE',
    ],
    command: '# Already generated in Step 1 by: php artisan make:model Supplier -mf',
    story:
      'The Pantry Manager (Eloquent Model) translates safe PHP calls into parameterized SQL. Setting `$fillable` tells Laravel which fields are safe to accept when saving a new supplier.',
    codeTitle: 'app/Models/Supplier.php',
    code: `class Supplier extends Model
{
    use HasFactory;

    // Whitelist columns allowed for Supplier::create($data)
    protected $fillable = ['company_name', 'contact_email', 'city'];
}`,
    handoffFrom: 'Step 1: `suppliers` table schema columns',
    handoffTo: 'Step 3: Factory & Seeder use Supplier::factory() to fill rows',
    checkpoint:
      'Double-check every column name in $fillable matches the migration spelling exactly.',
    activePacket: 'db-to-laravel',
  },
  {
    step: 3,
    tier: 'tier3',
    tierLabel: 'Tier 3: MySQL Vault (:3306)',
    analogyTitle: 'Move-In Essentials & Staging Furniture',
    analogyRole: 'Factory & Seeder',
    shortTitle: 'Seed MySQL',
    headline: 'Step 3: Populate Staging Data & Build the Table in MySQL',
    folderPath: 'backend/database/factories/SupplierFactory.php + DatabaseSeeder.php',
    treeLines: [
      'backend/',
      '  └─ database/',
      '      ├─ factories/SupplierFactory.php  ◀ EDIT HERE',
      '      └─ seeders/DatabaseSeeder.php     ◀ CALL FACTORY HERE',
    ],
    command: 'php artisan migrate:fresh --seed',
    story:
      'Instead of typing 10 fake suppliers by hand in MySQL Workbench, the Factory acts like Staging Furniture—filling the new `suppliers` table cleanly in under 2 seconds.',
    codeTitle: 'database/factories/SupplierFactory.php & DatabaseSeeder.php',
    code: `// SupplierFactory.php
return [
    'company_name'  => fake()->company(),
    'contact_email' => fake()->unique()->companyEmail(),
    'city'          => fake()->city(),
];

// DatabaseSeeder.php (inside run())
\\App\\Models\\Supplier::factory()->count(10)->create();`,
    handoffFrom: 'Step 2: Supplier Model with HasFactory',
    handoffTo: 'Step 4: SupplierController reads these real MySQL rows',
    checkpoint:
      'Refresh MySQL Workbench / VS Code Database Client → run SELECT * FROM suppliers; (10 rows!).',
    activePacket: 'seed-vault',
  },
  {
    step: 4,
    tier: 'tier2',
    tierLabel: 'Tier 2: Laravel Kitchen',
    analogyTitle: 'The Head Chef',
    analogyRole: 'API Controller',
    shortTitle: 'Controller',
    headline: 'Step 4: Create the Head Chef (Validate & Serve JSON)',
    folderPath: 'backend/app/Http/Controllers/SupplierController.php',
    treeLines: [
      'backend/',
      '  └─ app/',
      '      └─ Http/',
      '          └─ Controllers/',
      '              ├─ CategoryController.php',
      '              ├─ ProductController.php',
      '              └─ SupplierController.php  ◀ CREATE & EDIT',
    ],
    command: 'php artisan make:controller SupplierController --api',
    story:
      'The Head Chef inspects incoming ingredients (`$request->validate()`). Bad input gets rejected with red `422` BEFORE touching MySQL; valid input is saved and plated as `201 Created` JSON.',
    codeTitle: 'app/Http/Controllers/SupplierController.php',
    code: `public function index()
{
    return response()->json(Supplier::latest()->get(), 200);
}

public function store(Request $request)
{
    $data = $request->validate([
        'company_name'  => 'required|string|max:120',
        'contact_email' => 'required|email|unique:suppliers,contact_email',
        'city'          => 'required|string|max:80',
    ]);

    return response()->json(Supplier::create($data), 201);
}`,
    handoffFrom: 'Step 3: Live rows stored in MySQL `suppliers` table',
    handoffTo: 'Step 5: routes/api.php connects URLs to index() and store()',
    checkpoint:
      'Confirm `use App\\Models\\Supplier;` is imported at the top of SupplierController.php.',
    activePacket: 'db-to-laravel',
  },
  {
    step: 5,
    tier: 'tier2',
    tierLabel: 'Tier 2: Laravel Kitchen (:8000)',
    analogyTitle: 'The Receptionist / Switchboard',
    analogyRole: 'API Routes',
    shortTitle: 'API Route',
    headline: 'Step 5: Expose the Endpoint in routes/api.php',
    folderPath: 'backend/routes/api.php',
    treeLines: [
      'backend/',
      '  └─ routes/',
      '      ├─ web.php',
      '      └─ api.php  ◀ REGISTER ROUTE HERE',
    ],
    command: 'php artisan route:list --path=api',
    story:
      'Even the best Head Chef cannot cook if the Receptionist does not know their extension! Adding `Route::apiResource` opens `GET /api/suppliers` and `POST /api/suppliers` to React.',
    codeTitle: 'routes/api.php',
    code: `use App\\Http\\Controllers\\SupplierController;

Route::get('/categories', [CategoryController::class, 'index']);
Route::apiResource('products', ProductController::class);
Route::apiResource('suppliers', SupplierController::class); // ◀ NEW!`,
    handoffFrom: 'Step 4: SupplierController methods (index, store, show, update, destroy)',
    handoffTo: 'Step 6: Frontend Axios client calls http://127.0.0.1:8000/api/suppliers',
    checkpoint:
      'Run `php artisan route:list --path=api` and verify `GET|HEAD api/suppliers` & `POST api/suppliers` appear.',
    activePacket: 'laravel-to-react',
  },
  {
    step: 6,
    tier: 'bridge',
    tierLabel: 'Tier 1 ↔ Tier 2 HTTP Bridge',
    analogyTitle: 'The Waiter',
    analogyRole: 'Centralized Axios Client',
    shortTitle: 'Axios Bridge',
    headline: 'Step 6: Reuse the Shared Axios Client (Zero Extra Config!)',
    folderPath: 'frontend/src/api/axiosClient.js',
    treeLines: [
      'frontend/',
      '  └─ src/',
      '      └─ api/',
      '          └─ axiosClient.js  ◀ ALREADY POINTS TO :8000/api',
    ],
    command: '# No new install needed! Just import axiosClient in your new React page.',
    story:
      'Because our Waiter (`axiosClient.js`) already knows the Kitchen address (`http://127.0.0.1:8000/api`) and CORS allows `:5173`, any new frontend page just calls `/suppliers` directly.',
    codeTitle: 'How your new React page calls Laravel via axiosClient',
    code: `import axiosClient from '../api/axiosClient';

// Fetch all rows from MySQL -> returns 200 OK JSON array
const res = await axiosClient.get('/suppliers');

// Insert a new row -> returns 201 Created (or 422 on bad input)
await axiosClient.post('/suppliers', { company_name, contact_email, city });`,
    handoffFrom: 'Step 5: Live Laravel endpoint at http://127.0.0.1:8000/api/suppliers',
    handoffTo: 'Step 7: SuppliersPage.jsx renders the JSON response in the UI',
    checkpoint:
      'Ensure `php artisan serve` is running on http://127.0.0.1:8000 so CORS matches :5173.',
    activePacket: 'laravel-to-react',
  },
  {
    step: 7,
    tier: 'tier1',
    tierLabel: 'Tier 1: React Dining Room (:5173)',
    analogyTitle: 'New Dining Room Section',
    analogyRole: 'React Page Component',
    shortTitle: 'React Page',
    headline: 'Step 7: Build the New Frontend Page Component',
    folderPath: 'frontend/src/components/SuppliersPage.jsx',
    treeLines: [
      'frontend/',
      '  └─ src/',
      '      └─ components/',
      '          ├─ LifecycleTracer.jsx',
      '          ├─ ProductForm.jsx',
      '          ├─ ProductTable.jsx',
      '          └─ SuppliersPage.jsx  ◀ CREATE NEW PAGE HERE',
    ],
    command: '# Create frontend/src/components/SuppliersPage.jsx in VS Code',
    story:
      'Now we set up a brand-new section in the Dining Room! `useEffect` requests the live rows on load, renders them in a table, and provides an Add Supplier form with 422 error display.',
    codeTitle: 'frontend/src/components/SuppliersPage.jsx (Core Pattern)',
    code: `export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState([]);

  useEffect(() => {
    axiosClient.get('/suppliers').then((res) => setSuppliers(res.data));
  }, []);

  return (
    <section className="card">
      <h2>Suppliers ({suppliers.length})</h2>
      {/* Form calling axiosClient.post('/suppliers', ...) + Table */}
    </section>
  );
}`,
    handoffFrom: 'Step 6: axiosClient GET / POST calls returning live JSON',
    handoffTo: 'Step 8: App.jsx adds a navigation button so users can open this page',
    checkpoint:
      'Remember: ZERO hardcoded mock arrays — initial state starts empty `useState([])` and fills from MySQL!',
    activePacket: 'react-render',
  },
  {
    step: 8,
    tier: 'tier1',
    tierLabel: 'Tier 1: Full 3-Tier Loop Complete!',
    analogyTitle: 'Dining Room Floor Plan & Menu',
    analogyRole: 'App Navigation Wiring',
    shortTitle: 'Wire in App.jsx',
    headline: 'Step 8: Connect the New Page in App.jsx & Run the F5 Test',
    folderPath: 'frontend/src/App.jsx',
    treeLines: [
      'frontend/',
      '  └─ src/',
      '      ├─ components/SuppliersPage.jsx',
      '      └─ App.jsx  ◀ ADD TAB / VIEW SWITCHER HERE',
    ],
    command: 'npm run dev   # Open http://127.0.0.1:5173 → click Suppliers → Add → Press F5!',
    story:
      'Wire `SuppliersPage` into `App.jsx` so guests can switch between Products and Suppliers. Submit a new supplier, watch `201 Created` in Network DevTools, then press **F5** to prove it lives in MySQL!',
    codeTitle: 'frontend/src/App.jsx (Simple Tab Switcher)',
    code: `const [activePage, setActivePage] = useState('products');

// In header nav:
<button onClick={() => setActivePage('products')}>Products</button>
<button onClick={() => setActivePage('suppliers')}>Suppliers</button>

// In <main>:
{activePage === 'products' ? <ProductsWorkspace /> : <SuppliersPage />}`,
    handoffFrom: 'Step 7: SuppliersPage.jsx component',
    handoffTo: 'Live End-to-End Loop: React (:5173) ⇄ Laravel (:8000) ⇄ MySQL (:3306)',
    checkpoint:
      'Final Proof: Invalid email triggers red 422; valid supplier returns 201 and survives F5 + shows in MySQL!',
    activePacket: 'full-loop',
  },
];

export default function FeatureFlowGuide() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [copied, setCopied] = useState(false);

  const current = FLOW_STEPS[currentIndex];
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === FLOW_STEPS.length - 1;

  function goPrev() {
    setIsPlaying(false);
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }

  function goNext() {
    setIsPlaying(false);
    setCurrentIndex((prev) => Math.min(FLOW_STEPS.length - 1, prev + 1));
  }

  function handleReset() {
    setIsPlaying(false);
    setCurrentIndex(0);
  }

  function handleTogglePlay() {
    if (isLast) {
      setCurrentIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  }

  // Keyboard support: ArrowLeft / ArrowRight for smooth classroom clicker presentation
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        setIsPlaying(false);
        setCurrentIndex((prev) => Math.min(FLOW_STEPS.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setIsPlaying(false);
        setCurrentIndex((prev) => Math.max(0, prev - 1));
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Auto-play timer for hands-free flow demonstration
  useEffect(() => {
    if (!isPlaying) return;
    if (currentIndex >= FLOW_STEPS.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setCurrentIndex((prev) => Math.min(FLOW_STEPS.length - 1, prev + 1));
    }, 3200);
    return () => clearTimeout(timer);
  }, [isPlaying, currentIndex]);

  function handleCopyCommand() {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(current.command);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  // Determine which 3-tier nodes and arrows light up for the active step
  const tier3Active = current.tier === 'tier3' || current.activePacket === 'full-loop';
  const tier2Active =
    current.tier === 'tier2' ||
    current.tier === 'bridge' ||
    current.activePacket === 'full-loop' ||
    current.step === 1;
  const tier1Active =
    current.tier === 'tier1' ||
    current.tier === 'bridge' ||
    current.activePacket === 'full-loop';

  const arrowDbLaravelActive =
    current.step <= 4 || current.activePacket === 'full-loop';
  const arrowLaravelReactActive =
    current.step >= 5 || current.activePacket === 'full-loop';

  return (
    <div className="flow-guide-shell">
      {/* Top Control & Header Bar */}
      <section className="card flow-header-card">
        <div className="flow-top-bar">
          <div>
            <span className="eyebrow">INTERACTIVE LECTURE SIMULATOR • RESTAURANT KITCHEN ANALOGY</span>
            <h2 className="section-title">
              How to Build a Full-Stack Feature: New MySQL Table → New React Page
            </h2>
            <p className="muted-text">
              Example simulation: adding a <code>suppliers</code> table and a live{' '}
              <code>SuppliersPage.jsx</code>. Use the buttons below or press{' '}
              <code>←</code> / <code>→</code> arrow keys.
            </p>
          </div>

          <div className="flow-controls">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={goPrev}
              disabled={isFirst}
            >
              ← Previous Step
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={goNext}
              disabled={isLast}
            >
              Next Step →
            </button>
            <button
              type="button"
              className={`btn btn-sm ${isPlaying ? 'btn-gold' : 'btn-outline'}`}
              onClick={handleTogglePlay}
            >
              {isPlaying ? '⏸ Pause' : isLast ? '▶ Replay' : '▶ Auto-Play'}
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleReset}
              disabled={isFirst && !isPlaying}
            >
              ↺ Reset
            </button>
          </div>
        </div>

        {/* Clickable 8-Step Progress Stepper */}
        <div className="stepper-track" role="tablist" aria-label="8-Step Feature Build Flow">
          {FLOW_STEPS.map((item, idx) => {
            const state =
              idx === currentIndex
                ? 'stepper-current'
                : idx < currentIndex
                  ? 'stepper-done'
                  : 'stepper-upcoming';
            return (
              <button
                key={item.step}
                type="button"
                role="tab"
                aria-selected={idx === currentIndex}
                className={`stepper-node ${state}`}
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentIndex(idx);
                }}
              >
                <span className="stepper-circle">
                  {idx < currentIndex ? '✓' : item.step}
                </span>
                <span className="stepper-label">{item.shortTitle}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Animated 3-Tier Architecture Stage */}
      <section className="card stage-card" aria-label="Animated 3-Tier Flow">
        <div className="stage-grid">
          {/* Tier 3: MySQL */}
          <div className={`tier-box ${tier3Active ? 'tier-box-active' : ''}`}>
            <span className="tier-tag">TIER 3 • :3306</span>
            <h3>Laragon MySQL</h3>
            <p className="tier-analogy">The Pantry / Vault</p>
            <div className="tier-files">
              <span className={current.step === 1 ? 'chip-highlight' : 'chip-muted'}>
                migrations/
              </span>
              <span className={current.step === 3 ? 'chip-highlight' : 'chip-muted'}>
                webdev2_app.suppliers
              </span>
            </div>
          </div>

          {/* Animated Pipe 1: MySQL <-> Laravel */}
          <div className={`flow-pipe ${arrowDbLaravelActive ? 'pipe-active' : ''}`}>
            <span className="pipe-label">Eloquent SQL</span>
            <div className="pipe-track">
              <span className="pipe-packet" />
            </div>
            <span className="pipe-sublabel">Steps 1 – 4</span>
          </div>

          {/* Tier 2: Laravel */}
          <div className={`tier-box ${tier2Active ? 'tier-box-active' : ''}`}>
            <span className="tier-tag">TIER 2 • :8000</span>
            <h3>Laravel REST API</h3>
            <p className="tier-analogy">The Kitchen (MVC)</p>
            <div className="tier-files">
              <span className={current.step === 2 ? 'chip-highlight' : 'chip-muted'}>
                Models/
              </span>
              <span className={current.step === 4 ? 'chip-highlight' : 'chip-muted'}>
                Controllers/
              </span>
              <span className={current.step === 5 ? 'chip-highlight' : 'chip-muted'}>
                routes/api.php
              </span>
            </div>
          </div>

          {/* Animated Pipe 2: Laravel <-> React */}
          <div className={`flow-pipe ${arrowLaravelReactActive ? 'pipe-active' : ''}`}>
            <span className="pipe-label">HTTP / JSON</span>
            <div className="pipe-track">
              <span className="pipe-packet" />
            </div>
            <span className="pipe-sublabel">Steps 5 – 8</span>
          </div>

          {/* Tier 1: React */}
          <div className={`tier-box ${tier1Active ? 'tier-box-active' : ''}`}>
            <span className="tier-tag">TIER 1 • :5173</span>
            <h3>React + Vite SPA</h3>
            <p className="tier-analogy">The Dining Room</p>
            <div className="tier-files">
              <span className={current.step === 6 ? 'chip-highlight' : 'chip-muted'}>
                api/axiosClient.js
              </span>
              <span className={current.step === 7 ? 'chip-highlight' : 'chip-muted'}>
                SuppliersPage.jsx
              </span>
              <span className={current.step === 8 ? 'chip-highlight' : 'chip-muted'}>
                App.jsx
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Active Step Deep-Dive Panel */}
      <section key={current.step} className="card step-detail-card step-animate-in">
        <div className="step-detail-header">
          <div>
            <div className="step-badges-row">
              <span className="step-counter-badge">
                STEP {current.step} OF {FLOW_STEPS.length}
              </span>
              <span className="analogy-badge">
                {current.analogyTitle} ({current.analogyRole})
              </span>
              <span className="tier-mini-badge">{current.tierLabel}</span>
            </div>
            <h2 className="step-headline">{current.headline}</h2>
            <p className="step-story">{current.story}</p>
          </div>
        </div>

        <div className="step-detail-grid">
          {/* Left Column: Folder Path, Command & Handoff */}
          <div className="detail-col">
            <div className="info-box">
              <div className="info-box-title">Where It Lives (Exact Folder Path)</div>
              <code className="path-banner">{current.folderPath}</code>
              <pre className="folder-tree">{current.treeLines.join('\n')}</pre>
            </div>

            <div className="info-box">
              <div className="info-box-row">
                <span className="info-box-title">Terminal Command</span>
                <button
                  type="button"
                  className="btn btn-outline btn-xs"
                  onClick={handleCopyCommand}
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <pre className="cmd-box">{current.command}</pre>
            </div>

            <div className="handoff-box">
              <div>
                <strong>← Connected From:</strong> {current.handoffFrom}
              </div>
              <div>
                <strong>→ Connects Next To:</strong> {current.handoffTo}
              </div>
            </div>
          </div>

          {/* Right Column: Code Blueprint & Verification Checkpoint */}
          <div className="detail-col">
            <div className="code-panel">
              <div className="code-panel-header">
                <span>Code Blueprint</span>
                <code>{current.codeTitle}</code>
              </div>
              <pre className="code-panel-pre">{current.code}</pre>
            </div>

            <div className="checkpoint-box">
              <span className="checkpoint-label">VERIFY BEFORE MOVING ON</span>
              <p>{current.checkpoint}</p>
            </div>
          </div>
        </div>

        {/* Bottom Prev / Next Bar for Easy Lecture Pacing */}
        <div className="step-footer-nav">
          <button
            type="button"
            className="btn btn-outline"
            onClick={goPrev}
            disabled={isFirst}
          >
            ← Back to {isFirst ? 'Start' : `Step ${current.step - 1}: ${FLOW_STEPS[currentIndex - 1].shortTitle}`}
          </button>

          <span className="footer-hint">
            Tip: Pair this walkthrough with <code>TLA_Week2_FullStack_Simulation.md</code>
          </span>

          <button
            type="button"
            className="btn btn-primary"
            onClick={goNext}
            disabled={isLast}
          >
            {isLast
              ? 'All 8 Steps Complete!'
              : `Next: Step ${current.step + 1} (${FLOW_STEPS[currentIndex + 1].shortTitle}) →`}
          </button>
        </div>
      </section>
    </div>
  );
}
