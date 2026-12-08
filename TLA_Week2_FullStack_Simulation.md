# Teaching-Learning Activity (TLA) — Week 2 Full-Stack Simulation

## Building a New Feature End-to-End: From MySQL Table to React Page

**Course:** CC013.23 — Web Applications Development 2 (College of Computer Studies, UIC)  
**Instructor:** Mr. Joshua M. Cister  
**Scope:** Lesson 1 (3-Tier Architecture & HTTP/JSON) & Lesson 2 (Laravel Migrations, Models, Factories, Seeders & REST APIs)  
**Estimated Duration:** 45–60 Minutes (Guided Lab Simulation)  
**Project Folder:** `webdev2-lesson2-demo/`

---

| Student Name | Section / Schedule | Date | Score           |
| :----------- | :----------------- | :--- | :-------------- |
|              |                    |      | **\_\_\_ / 20** |

---

## 1. Learning Outcomes

By the end of this simulation activity, you will be able to:

1. **Create** a new database table (`suppliers`) using a Laravel Migration, Eloquent Model, Factory, and Seeder (`Tier 3 ↔ Tier 2`).
2. **Expose** RESTful JSON endpoints (`GET /api/suppliers`, `POST /api/suppliers`) with server-side validation (`200 OK`, `201 Created`, `422 Unprocessable Entity`).
3. **Connect** a brand-new React page (`Tier 1`) to your Laravel API via Axios—with **zero hardcoded mock JSON**—and prove database persistence using the **F5 Refresh Test**.

---

## 2. Activity Scenario — _"Expanding the Restaurant Kitchen"_

Our `webdev2-lesson2-demo` store currently tracks **Categories** and **Products**.  
Your manager now asks you to add a **Suppliers Directory** so the team can view existing suppliers and register new ones from the React web app.

Follow the exact same **8-Step Restaurant Kitchen Pattern** you observed for `categories` + `products` in the **Architecture Simulator (8 Steps)** tab inside `http://127.0.0.1:5173`:

```text
Tier 3: MySQL (:3306)   ──►   Tier 2: Laravel API (:8000)   ──►   Tier 1: React SPA (:5173)
[1. Migration]                [2. Model]   [4. Controller]        [6. Axios Client]
[3. Factory & Seeder]                      [5. routes/api.php]    [7. SuppliersPage.jsx]
                                                                  [8. App.jsx Navigation]
```

---

## 3. Pre-Flight Checklist (2 Minutes)

Before starting Step 1, confirm all 3 tiers are running:

- [ ] **Laragon:** Click **Start All** (MySQL active on port `3306`).
- [ ] **Terminal 1 (`/backend`):** Run `php artisan db:show` and confirm green connection to `webdev2_app`.
- [ ] **Terminal 2 (`/frontend`):** Run `npm run dev` and open `http://127.0.0.1:5173`.
- [ ] **Database Viewer:** Open **MySQL Workbench** or VS Code **Database Client** connected to `webdev2_app`.

---

## 4. Guided 8-Step Simulation Procedure

### Step 1 — Kitchen Blueprint _(Database Migration)_

- **Where it lives:** `backend/database/migrations/xxxx_create_suppliers_table.php`
- **Terminal 1 (`/backend`):**
  ```bash
  php artisan make:model Supplier -mf
  ```
- **Task:** Open the generated `*_create_suppliers_table.php` file and define the columns inside `up()`:
  ```php
  Schema::create('suppliers', function (Blueprint $table) {
      $table->id();
      $table->string('company_name', 120);
      $table->string('contact_email', 120)->unique();
      $table->string('city', 80);
      $table->timestamps();
  });
  ```
- **Checkpoint:** `[ ]` Confirm `down()` contains `Schema::dropIfExists('suppliers');`.

---

### Step 2 — The Pantry Manager _(Eloquent Model)_

- **Where it lives:** `backend/app/Models/Supplier.php`
- **Task:** Add `HasFactory` and whitelist the 3 columns in `$fillable` so Laravel allows `Supplier::create(...)`:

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

- **Checkpoint:** `[ ]` Every column name in `$fillable` matches Step 1's migration spelling.

---

### Step 3 — Staging Furniture _(Factory & Seeder)_

- **Where it lives:**
  - `backend/database/factories/SupplierFactory.php`
  - `backend/database/seeders/DatabaseSeeder.php`
- **Task A:** Inside `SupplierFactory.php` → `definition()`, return fake supplier data:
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
- **Task B:** Inside `DatabaseSeeder.php` → `run()`, add this line at the bottom (and import `use App\Models\Supplier;`):
  ```php
  Supplier::factory()->count(10)->create();
  ```
- **Terminal 1 (`/backend`):**
  ```bash
  php artisan migrate:fresh --seed
  ```
- **Checkpoint:** `[ ]` Refresh your Database Viewer and run `SELECT * FROM suppliers;` — confirm **10 rows** appear!

---

### Step 4 — The Head Chef _(API Controller & Validation Guard)_

- **Where it lives:** `backend/app/Http/Controllers/SupplierController.php`
- **Terminal 1 (`/backend`):**
  ```bash
  php artisan make:controller SupplierController --api
  ```
- **Task:** Import `use App\Models\Supplier;` and implement `index()` and `store()`:

  ```php
  public function index()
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

      $supplier = Supplier::create($data);

      return response()->json($supplier, 201);
  }
  ```

- **Checkpoint:** `[ ]` Confirm `store()` returns HTTP status `201` (Created).

---

### Step 5 — The Receptionist / Switchboard _(API Routes)_

- **Where it lives:** `backend/routes/api.php`
- **Task:** Import `SupplierController` at the top and register the API resource route:

  ```php
  use App\Http\Controllers\SupplierController;

  Route::apiResource('suppliers', SupplierController::class);
  ```

- **Terminal 1 (`/backend`):**
  ```bash
  php artisan route:list --path=api
  php artisan serve
  ```
- **Checkpoint:** `[ ]` Confirm `GET|HEAD api/suppliers` and `POST api/suppliers` appear in the route list. _(Take Screenshot #1)_

---

### Step 6 — The Waiter _(Reuse Shared Axios Client)_

- **Where it lives:** `frontend/src/api/axiosClient.js`
- **Task:** Inspect `axiosClient.js`—no edits needed! Notice its `baseURL` already points to `http://127.0.0.1:8000/api` and CORS is already configured for `:5173`.
- **Checkpoint:** `[ ]` Confirm you understand why React calls `axiosClient.get('/suppliers')` instead of writing SQL directly.

---

### Step 7 — New Dining Room Section _(Create React Page Component)_

- **Where it lives:** `frontend/src/components/SuppliersPage.jsx` _(create this new file)_
- **Task:** Create `SuppliersPage.jsx` that fetches live rows on load (`GET /api/suppliers`), renders them in a table, and lets users submit new suppliers (`POST /api/suppliers`) with `noValidate` so Laravel's `422` errors display clearly:

  ```jsx
  import { useEffect, useState } from "react";
  import axiosClient from "../api/axiosClient";

  export default function SuppliersPage() {
    const [suppliers, setSuppliers] = useState([]);
    const [companyName, setCompanyName] = useState("");
    const [contactEmail, setContactEmail] = useState("");
    const [city, setCity] = useState("");
    const [errors, setErrors] = useState(null);

    useEffect(() => {
      axiosClient.get("/suppliers").then((res) => setSuppliers(res.data));
    }, []);

    async function handleSubmit(e) {
      e.preventDefault();
      setErrors(null);
      try {
        const res = await axiosClient.post("/suppliers", {
          company_name: companyName,
          contact_email: contactEmail,
          city,
        });
        setSuppliers((prev) => [res.data, ...prev]);
        setCompanyName("");
        setContactEmail("");
        setCity("");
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
              <label>Company Name</label>
              <input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Contact Email</label>
              <input
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>City</label>
              <input value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary btn-full">
              Save Supplier to MySQL
            </button>
          </form>

          {errors && (
            <div className="alert alert-error">
              <strong>422 Unprocessable Entity</strong>
              <ul className="error-list">
                {Object.entries(errors).map(([field, msgs]) => (
                  <li key={field}>
                    <code>{field}</code>: {msgs.join(" ")}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="card">
          <span className="eyebrow">LIVE MYSQL ROWS (GET /api/suppliers)</span>
          <h2 className="section-title">Suppliers ({suppliers.length})</h2>
          <div className="table-wrap">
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

- **Checkpoint:** `[ ]` Save `frontend/src/components/SuppliersPage.jsx` with zero Vite console errors.

---

### Step 8 — Dining Room Navigation & F5 Persistence Test

- **Where it lives:** `frontend/src/App.jsx`
- **Task:**
  1. Import `SuppliersPage` at the top of `App.jsx`:
     ```jsx
     import SuppliersPage from "./components/SuppliersPage";
     ```
  2. Add a **Suppliers** button inside `.view-switcher` that sets `setActiveView('suppliers')`.
  3. Inside `<main>`, render `<SuppliersPage />` when `activeView === 'suppliers'`.
- **Live Verification Tests (Chrome + DevTools → Network → Fetch/XHR):**
  - [ ] **Test A (Invalid — 422 Guard):** Submit an empty company name and invalid email (`"not-an-email"`). Confirm Laravel returns **`422 Unprocessable Entity`** and displays the red error alert. _(Take Screenshot #2)_
  - [ ] **Test B (Valid — 201 Created):** Submit:
    - Company Name: `"Davao Tech Hub"`
    - Contact Email: `"sales@davaotech.ph"`
    - City: `"Davao City"`
    - Confirm Network tab shows **`201 Created`** and the row appears at the top of the table.
  - [ ] **Test C (F5 Persistence Test):** Press **F5** to reload the browser, click **Suppliers**, and confirm `"Davao Tech Hub"` is still there—and appears in MySQL (`SELECT * FROM suppliers;`). _(Take Screenshots #3 & #4)_

---

## 5. Short Reflection Questions (Answer Briefly)

1. In our Restaurant Kitchen analogy, what happens if you forget **Step 5 (`routes/api.php`)** even though your Migration, Model, and Controller are all correct?

   > _Answer:_ ************************************\_\_\_************************************

2. During **Test A**, why did Laravel return **`422 Unprocessable Entity`** instead of inserting a blank row into MySQL? Which component stopped the request?

   > _Answer:_ ************************************\_\_\_************************************

3. Run `git status` inside `/backend`. Why should `.env` and `vendor/` **never** appear as tracked files in your Git repository?
   > _Answer:_ ************************************\_\_\_************************************

---

## 6. Submission & Grading Rubric (20 Points)

Submit a single document (or folder) containing your **4 Screenshots** + **Reflection Answers**:

1. `php artisan route:list --path=api` showing `/api/suppliers`
2. React UI + DevTools showing **`422 Unprocessable Entity`** on invalid input
3. React UI after **F5** refresh showing your newly saved supplier (`201 Created`)
4. MySQL Workbench / VS Code Database Client showing `SELECT * FROM suppliers;` with seeded + newly added rows

| Criteria                                       | Excellent (5 pts)                                                                                          | Developing (3 pts)                                         | Needs Work (1 pt)                    |
| :--------------------------------------------- | :--------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------- | :----------------------------------- |
| **1. Database & Seeding (Steps 1–3)**          | Migration, `$fillable`, Factory, and Seeder run cleanly via `migrate:fresh --seed` with 10 rows in MySQL.  | Table created, but minor issue in seeding or `$fillable`.  | Table missing or migration errors.   |
| **2. API & 422 Validation (Steps 4–5)**        | `GET` (`200`), `POST` (`201`), and validation guard (`422`) all work cleanly via `routes/api.php`.         | Endpoints work, but validation or status codes incomplete. | API returns `404` or `500` errors.   |
| **3. React Integration & F5 Test (Steps 6–8)** | `SuppliersPage.jsx` loads live MySQL rows, inserts new supplier, displays `422` errors, and survives `F5`. | Displays rows, but form submission or refresh fails.       | Hardcoded mock data or broken UI.    |
| **4. Git Hygiene & Reflection**                | All 3 reflection answers accurate; `git status` confirms `.env` and `vendor/` are ignored.                 | Partial reflection answers or missing screenshot proof.    | Missing reflection or pushed `.env`. |
