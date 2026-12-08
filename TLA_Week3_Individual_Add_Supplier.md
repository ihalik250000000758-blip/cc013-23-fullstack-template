# Week 3 Individual Teaching-Learning Activity (TLA 3A)
## Full-Stack Feature Simulation: Adding a New Table (`suppliers`) to a Live React Page

**Course:** CC013.23 — Web Applications Development 2  
**Author & Creator:** Sir Joshua M. Cister ([https://github.com/jcister](https://github.com/jcister))  
**Activity Type:** Individual Laboratory Simulation (45–60 Minutes)  
**Template Repository:** `webdev2-lesson2-demo` (Laravel REST API + React/Vite + Laragon MySQL)

> **Disclosure & Notice:** This worksheet and companion interactive platform are independent supplemental learning materials created by **Sir Joshua M. Cister** ([`github.com/jcister`](https://github.com/jcister)) and are **not an official workbook or institutional publication** of the College of Computer Studies (CCS). Provided for educational, non-commercial use under standard IT etiquette, academic integrity, and IP attribution protocols.

---

| Student Name | Section / Schedule | Date | Score |
| :--- | :--- | :--- | :--- |
| | | | **___ / 20** |

---

## 1. Learning Outcomes

After observing the **Live Product Vault** and **Architecture Simulator (9 Steps • CRUD)** inside `http://127.0.0.1:5173`, you will independently extend this template repository to:
1. **Create** a new MySQL table (`suppliers`) using a Laravel Migration, Eloquent Model, Factory, and Seeder (`Tier 3 ↔ Tier 2`).
2. **Expose** RESTful JSON endpoints (`GET /api/suppliers`, `POST /api/suppliers`) with server-side validation (`200 OK`, `201 Created`, `422 Unprocessable Entity`).
3. **Build & Connect** a brand-new React view (`SuppliersPage.jsx`) wired into `App.jsx` via the shared `axiosClient.js`—with **zero hardcoded mock JSON**—and prove persistence via the **F5 Refresh Test**.

---

## 2. Scenario — *"Adding a Suppliers Directory to the Kitchen"*

Your cloned template repo (`webdev2-lesson2-demo`) already runs `categories` + `products`.  
Using the **exact same Restaurant Kitchen pattern** shown in **Steps 1–7 of the Architecture Simulator**, build a **Suppliers Directory** (`suppliers` table: `id`, `company_name`, `contact_email`, `city`, `timestamps`) and connect it to a new **Suppliers** tab in the top navigation bar.

```text
Tier 3: MySQL (:3306)   ──►   Tier 2: Laravel API (:8000)   ──►   Tier 1: React SPA (:5173)
[1] Migration Blueprint       [2] Supplier Model ($fillable)      [6] Shared axiosClient.js
[3] Factory & Seeder (10)     [4] SupplierController (201/422)    [7] SuppliersPage.jsx
                              [5] routes/api.php                  [8] App.jsx Tab + F5 Test
```

---

## 3. Pre-Flight Checklist (Clone & Observe — 5 Minutes)

- [ ] Clone the template repository and open `webdev2-lesson2-demo/` in VS Code.
- [ ] **Laragon:** Click **Start All** (MySQL active on port `3306`) and ensure `webdev2_app` schema exists.
- [ ] **Terminal 1 (`/backend`):** Run `composer install`, copy `.env.example` to `.env`, run `php artisan key:generate`, `php artisan db:show`, `php artisan migrate:fresh --seed`, and `php artisan serve`.
- [ ] **Terminal 2 (`/frontend`):** Run `npm install`, copy `.env.example` to `.env`, and run `npm run dev`.
- [ ] Open `http://127.0.0.1:5173` and review **Architecture Simulator (9 Steps • CRUD)** (Steps 1–7) before editing.

---

## 4. Step-by-Step Individual Simulation Procedure

### Step 1 — Kitchen Blueprint *(Database Migration)*
- **File Path:** `backend/database/migrations/xxxx_create_suppliers_table.php`
- **Terminal 1 (`/backend`):**
  ```bash
  php artisan make:model Supplier -mf
  ```
- **Task:** Open the new `*_create_suppliers_table.php` migration and update `up()`:
  ```php
  Schema::create('suppliers', function (Blueprint $table) {
      $table->id();
      $table->string('company_name', 120);
      $table->string('contact_email', 120)->unique();
      $table->string('city', 80);
      $table->timestamps();
  });
  ```
- **Checkpoint:** `[ ]` Confirm `down()` calls `Schema::dropIfExists('suppliers');`.

---

### Step 2 — The Pantry Manager *(Eloquent Model)*
- **File Path:** `backend/app/Models/Supplier.php`
- **Task:** Add `HasFactory` and whitelist all 3 input columns in `$fillable`:
  ```php
  <?php

  namespace App\Models;

  use Illuminate\Database\Eloquent\Factories\HasFactory;
  use Illuminate\Database\Eloquent\Model;

  class Supplier extends Model
  {
      use HasFactory;

      protected $fillable = ['company_name', 'contact_email', 'city'];
  }
  ```
- **Checkpoint:** `[ ]` Every column name in `$fillable` matches Step 1's migration spelling exactly.

---

### Step 3 — Staging Furniture *(Factory & Seeder)*
- **File Paths:**
  - `backend/database/factories/SupplierFactory.php`
  - `backend/database/seeders/DatabaseSeeder.php`
- **Task A:** Update `definition()` inside `SupplierFactory.php`:
  ```php
  public function definition(): array
  {
      return [
          'company_name'  => fake()->company(),
          'contact_email' => fake()->unique()->companyEmail(),
          'city'          => fake()->city(),
      ];
  }
  ```
- **Task B:** In `DatabaseSeeder.php`, import `use App\Models\Supplier;` and add this line at the bottom of `run()` (keep `Category` and `Product` seeding intact!):
  ```php
  Supplier::factory()->count(10)->create();
  ```
- **Terminal 1 (`/backend`):**
  ```bash
  php artisan migrate:fresh --seed
  ```
- **Checkpoint:** `[ ]` Open MySQL Workbench / VS Code Database Client → run `SELECT * FROM suppliers;` and confirm **10 seeded rows** appear alongside `categories` (3) and `products` (25).

---

### Step 4 — The Head Chef *(API Controller & 422 Validation Guard)*
- **File Path:** `backend/app/Http/Controllers/SupplierController.php`
- **Terminal 1 (`/backend`):**
  ```bash
  php artisan make:controller SupplierController --api
  ```
- **Task:** Import `use App\Models\Supplier;` and `use Illuminate\Http\JsonResponse;`, then implement `index()` and `store()`:
  ```php
  public function index(): JsonResponse
  {
      return response()->json(Supplier::latest()->get(), 200);
  }

  public function store(Request $request): JsonResponse
  {
      $data = $request->validate([
          'company_name'  => 'required|string|max:120',
          'contact_email' => 'required|email|unique:suppliers,contact_email',
          'city'          => 'required|string|max:80',
      ]);

      $supplier = Supplier::create($data);

      return response()->json($supplier, 201);
  }
  ```
- **Checkpoint:** `[ ]` Confirm `store()` returns HTTP `201` (Created) and uses `$request->validate(...)`.

---

### Step 5 — The Receptionist / Switchboard *(API Routes)*
- **File Path:** `backend/routes/api.php`
- **Task:** Import `use App\Http\Controllers\SupplierController;` and register the API resource route below `products`:
  ```php
  Route::get('/categories', [CategoryController::class, 'index']);
  Route::apiResource('products', ProductController::class);
  Route::apiResource('suppliers', SupplierController::class);
  ```
- **Terminal 1 (`/backend`):**
  ```bash
  php artisan route:list --path=api
  php artisan serve
  ```
- **Checkpoint:** `[ ]` Verify `GET|HEAD api/suppliers` and `POST api/suppliers` appear in the terminal output. *(Screenshot #1)*

---

### Step 6 — The Waiter *(Inspect Shared Axios Client)*
- **File Path:** `frontend/src/api/axiosClient.js`
- **Task:** Open `axiosClient.js`—**no edits needed!** Confirm `baseURL` already targets `http://127.0.0.1:8000/api` and CORS in `backend/config/cors.php` already allows `:5173`.
- **Checkpoint:** `[ ]` Ready to import `axiosClient` directly into your new React component.

---

### Step 7 — New Dining Room Section *(Create `SuppliersPage.jsx`)*
- **File Path:** `frontend/src/components/SuppliersPage.jsx` *(create this new file)*
- **Task:** Build `SuppliersPage.jsx` using the platform's existing editorial classes (`.workspace-grid`, `.card`, `.product-form`, `.products-table`, `.alert-error`):
  ```jsx
  import { useEffect, useState } from 'react';
  import axiosClient from '../api/axiosClient';

  export default function SuppliersPage() {
    const [suppliers, setSuppliers] = useState([]);
    const [companyName, setCompanyName] = useState('');
    const [contactEmail, setContactEmail] = useState('');
    const [city, setCity] = useState('');
    const [errors, setErrors] = useState(null);
    const [successMsg, setSuccessMsg] = useState('');

    useEffect(() => {
      axiosClient.get('/suppliers').then((res) => setSuppliers(res.data));
    }, []);

    async function handleSubmit(e) {
      e.preventDefault();
      setErrors(null);
      setSuccessMsg('');
      try {
        const res = await axiosClient.post('/suppliers', {
          company_name: companyName,
          contact_email: contactEmail,
          city,
        });
        setSuppliers((prev) => [res.data, ...prev]);
        setSuccessMsg(`201 Created — Saved "${res.data.company_name}" to MySQL!`);
        setCompanyName('');
        setContactEmail('');
        setCity('');
      } catch (err) {
        if (err.response?.status === 422) {
          setErrors(err.response.data.errors);
        }
      }
    }

    return (
      <div className="workspace-grid">
        <section className="card">
          <span className="eyebrow">WRITE TO MYSQL</span>
          <h2 className="section-title">Add Supplier</h2>
          <form onSubmit={handleSubmit} noValidate className="product-form">
            <div className="form-group">
              <label htmlFor="company_name">Company Name</label>
              <input
                id="company_name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Davao Tech Hub"
              />
            </div>
            <div className="form-group">
              <label htmlFor="contact_email">Contact Email</label>
              <input
                id="contact_email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="e.g. sales@davaotech.ph"
              />
            </div>
            <div className="form-group">
              <label htmlFor="city">City</label>
              <input
                id="city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Davao City"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-full">
              Save Supplier to MySQL
            </button>
          </form>

          {successMsg && <div className="alert alert-success"><strong>{successMsg}</strong></div>}

          {errors && (
            <div className="alert alert-error">
              <strong>422 Unprocessable Entity</strong>
              <ul className="error-list">
                {Object.entries(errors).map(([field, msgs]) => (
                  <li key={field}><code>{field}</code>: {msgs.join(' ')}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="card">
          <span className="eyebrow">LIVE MYSQL ROWS (GET /api/suppliers)</span>
          <h2 className="section-title">
            Suppliers Directory <span className="count-pill">{suppliers.length} rows</span>
          </h2>
          <div className="table-wrap" style={{ marginTop: '0.85rem' }}>
            <table className="products-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Company</th>
                  <th>Email</th>
                  <th>City</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((s) => (
                  <tr key={s.id}>
                    <td className="id-cell">#{s.id}</td>
                    <td className="name-cell">{s.company_name}</td>
                    <td>{s.contact_email}</td>
                    <td>{s.city}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }
  ```
- **Checkpoint:** `[ ]` Save `SuppliersPage.jsx` with zero Vite errors.

---

### Step 8 — Wire into `App.jsx` & Run the Live Verification Tests
- **File Path:** `frontend/src/App.jsx`
- **Task:**
  1. Import `SuppliersPage` at the top:
     ```jsx
     import SuppliersPage from './components/SuppliersPage';
     ```
  2. Inside `<nav className="view-switcher">`, add a third button:
     ```jsx
     <button
       type="button"
       role="tab"
       aria-selected={activeView === 'suppliers'}
       className={`switch-btn ${activeView === 'suppliers' ? 'switch-active' : ''}`}
       onClick={() => setActiveView('suppliers')}
     >
       Suppliers Directory
     </button>
     ```
  3. Inside `<main className="main-container">`, render `<SuppliersPage />` when `activeView === 'suppliers'`.
- **Live Verification Tests (Chrome DevTools → Network → Fetch/XHR):**
  - [ ] **Test A (Invalid — 422 Guard):** Submit an empty company name & invalid email (`"not-an-email"`). Confirm red **`422 Unprocessable Entity`** displays under the form and in DevTools. *(Screenshot #2)*
  - [ ] **Test B (Valid — 201 Created):** Submit `"Davao Tech Hub"`, `"sales@davaotech.ph"`, `"Davao City"`. Confirm **`201 Created`**.
  - [ ] **Test C (F5 Persistence Test):** Press **F5**, click **Suppliers Directory**, and confirm `"Davao Tech Hub"` survives the reload AND appears in `SELECT * FROM suppliers;` in MySQL. *(Screenshots #3 & #4)*

---

## 5. Individual Reflection Questions

1. In our Restaurant Kitchen analogy, what happens if you forget **Step 5 (`routes/api.php`)** even though your Migration, Model, and Controller are correct?
   > *Answer:* ___________________________________________________________________________

2. During **Test A**, which component rejected your invalid email with **`422 Unprocessable Entity`** *before* MySQL was touched?
   > *Answer:* ___________________________________________________________________________

3. Run `git status` inside `/backend`. Why does IT & security etiquette forbid committing `.env` and `vendor/` to GitHub?
   > *Answer:* ___________________________________________________________________________

---

## 6. Submission Proof & Grading Rubric (20 Points)

Submit your **4 Screenshots** + **Reflection Answers**:
1. `php artisan route:list --path=api` showing `api/suppliers`
2. React UI + DevTools showing **`422 Unprocessable Entity`**
3. React UI after **F5** refresh showing your saved supplier (`201 Created`)
4. MySQL Workbench / VS Code Database Client showing `SELECT * FROM suppliers;`

| Criteria | Excellent (5 pts) | Developing (3 pts) | Needs Work (1 pt) |
| :--- | :--- | :--- | :--- |
| **1. Database & Seeding (Steps 1–3)** | Migration, `$fillable`, Factory, and Seeder run cleanly via `migrate:fresh --seed` (10 rows in MySQL). | Table created, minor issue in seeding or `$fillable`. | Table missing or migration errors. |
| **2. API & 422 Validation (Steps 4–5)** | `GET` (`200`), `POST` (`201`), and `422` validation guard all work cleanly via `routes/api.php`. | Endpoints work, incomplete validation or status codes. | API returns `404` or `500`. |
| **3. React UI & F5 Test (Steps 6–8)** | `SuppliersPage.jsx` loads live MySQL rows, inserts row, displays `422` errors, and survives `F5`. | Displays rows, form submit or refresh fails. | Hardcoded mock data or broken UI. |
| **4. Git Hygiene & Reflection** | All 3 reflections accurate; `git status` confirms `.env` and `vendor/` are ignored. | Partial reflections or missing screenshot proof. | Missing reflection or committed `.env`. |

---

*Supplemental Learning Material created by **Sir Joshua M. Cister** ([https://github.com/jcister](https://github.com/jcister)). Not an official CCS workbook. Follow academic honesty, open-source license respect, and secure Git etiquette.*
