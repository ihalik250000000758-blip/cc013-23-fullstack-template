
# CC013.23 Starter Template Repo — `webdev2-lesson2-demo`

**Course:** CC013.23 — Web Applications Development 2 (College of Computer Studies, UIC)  
**Author & Creator:** Sir Joshua M. Cister ([https://github.com/jcister](https://github.com/jcister))  
**Scope:** 3-Tier Architecture, HTTP/JSON, Laravel Migrations, Models, Seeders, Factories & Full CRUD REST APIs (`Create`, `Read`, `Update`, `Delete`)

A clean, beginner-friendly **Starter Template Repository** for students to **clone, observe, and modify**. It runs a decoupled full-stack **Product Vault** (**React + Vite `:5173`** → **Laravel REST API `:8000`** → **Laragon MySQL `:3306`**) paired with an interactive **9-Step Architecture & Full CRUD Simulator** mapping every live file in this repository to our **Restaurant Kitchen Analogy**.

## How to Use This Template Repo (Students)

1. **Clone & Run** the starter app following the Quick Start Guide below.
2. **Observe** the working system in **Live Product Vault** and click **Architecture Simulator (9 Steps • CRUD)** in the header to trace every real file (`categories` + `products`) from MySQL to React across `GET`, `POST`, `PUT`, and `DELETE`.
3. **Modify & Extend (Week 3 TLAs):**
   - **Individual TLA (Week 3):** [`TLA_Week3_Individual_Add_Supplier.md`](./TLA_Week3_Individual_Add_Supplier.md) ([PDF](./TLA_Week3_Individual_Add_Supplier.pdf)) — Add a new `suppliers` table, `GET`/`POST` endpoints (`422` guard), and a live `SuppliersPage.jsx`.
   - **Group TLA (Week 3):** [`TLA_Week3_Group_Full_CRUD.md`](./TLA_Week3_Group_Full_CRUD.md) ([PDF](./TLA_Week3_Group_Full_CRUD.pdf)) — Implement **Full CRUD (`Create`, `Read`, `Update`, `Delete`)** in Laravel + React + MySQL with team roles and Git hygiene.

---

## 3-Tier Architecture Flow

```text
┌──────────────────────────────┐        HTTP / JSON         ┌──────────────────────────────┐        Eloquent SQL        ┌──────────────────────────────┐
│  Tier 1: React + Vite SPA    │  ───────────────────────►  │   Tier 2: Laravel REST API   │  ───────────────────────►  │    Tier 3: Laragon MySQL     │
│  http://127.0.0.1:5173       │  ◄───────────────────────  │   http://127.0.0.1:8000/api  │  ◄───────────────────────  │   127.0.0.1:3306 (webdev2_app)│
│  (The Dining Room)           │   200 / 201 / 422 JSON     │   (The Kitchen)              │        Database Rows       │   (The Pantry / Vault)       │
└──────────────────────────────┘                            └──────────────────────────────┘                            └──────────────────────────────┘
```

---

## The Restaurant Kitchen Analogy (API-Only MVC)

| Folder / File                      | Technical Role                            | Restaurant Kitchen Analogy                                                                             |
| ---------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `frontend/`                        | React + Vite SPA (`:5173`)                | **The Dining Room** — Guests browse & submit orders here; it _never_ talks to MySQL directly.          |
| `frontend/src/api/axiosClient.js`  | Centralized Axios HTTP Client             | **The Waiter** — Carries order tickets (HTTP requests) to `:8000/api` and brings back JSON dishes.     |
| `backend/routes/api.php`           | API Route Definitions                     | **The Receptionist / Switchboard** — Routes incoming URLs to the right controller method.              |
| `backend/app/Http/Controllers/`    | `CategoryController`, `ProductController` | **The Head Chef** — Validates incoming ingredients (`422` on bad input) and orchestrates logic.        |
| `backend/app/Models/`              | `Category`, `Product` (Eloquent ORM)      | **The Pantry Manager** — Safely translates PHP calls into parameterized SQL queries.                   |
| `backend/database/migrations/`     | Version-controlled schema blueprints      | **Kitchen Blueprints** — Builds `categories` (Parent) first, then `products` (Child) with Foreign Key. |
| `backend/database/seeders/`        | `DatabaseSeeder.php`                      | **Move-In Essentials** — Fixed required parent rows (`Peripherals`, `Audio`, `Monitors`).              |
| `backend/database/factories/`      | `ProductFactory.php`                      | **Staging Furniture** — Generates 25 realistic fake products in bulk for testing & demos.              |
| MySQL (`webdev2_app`)              | Laragon MySQL Server (`:3306`)            | **The Pantry / Vault** — Persistent relational storage that survives browser refreshes (`F5`).         |
| `backend/.env`                     | Local environment secrets                 | **Private House Keys** — Never push to GitHub (`.gitignore` blocks it; share `.env.example` instead).  |
| `backend/storage/logs/laravel.log` | Application error log                     | **Airplane Flight Black Box** — First file to open whenever a `500 Server Error` happens.              |

---

## Quick Start Guide (Laragon + VS Code + MySQL Workbench)

### 1. Start Laragon & Create the Database Schema

1. Open **Laragon** and click **Start All** (confirm MySQL is running on port `3306`).
2. Open **MySQL Workbench**, connect to your `Laragon Local` instance, and create the database schema if it does not exist yet:
   ```sql
   CREATE DATABASE IF NOT EXISTS webdev2_app;
   ```

### 2. Backend Setup (Terminal 1 — `/backend`)

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Verify `.env` uses Laragon MySQL:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=webdev2_app
DB_USERNAME=root
DB_PASSWORD=
```

Verify the connection, run migrations + seeders, check routes, and start Laravel:

```bash
php artisan db:show
php artisan migrate:fresh --seed
php artisan route:list --path=api
php artisan serve
```

Laravel API is now live at `http://127.0.0.1:8000`.

### 3. Frontend Setup (Terminal 2 — `/frontend`)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://127.0.0.1:5173` in Chrome with **DevTools → Network → Fetch/XHR** open.

---

## Quick Recovery Tips (During Class or Labs)

- **CORS Error in Browser Console:** Confirm `php artisan serve` is running on `http://127.0.0.1:8000` (not `localhost:8000`) and matches `frontend/src/api/axiosClient.js` and `frontend/.env`.
- **MySQL Connection Refused (`2002`):** Click **Start All** in Laragon and re-run `php artisan db:show`.
- **Empty Product List:** Re-run `php artisan migrate:fresh --seed` inside `/backend` to reset the 3 categories and 25 products cleanly in ~2 seconds.

---

## Guided "Test Your Understanding" Student Lab Challenges

### Challenge 1 — Migration & Seeder (Move-In Essentials)

1. Open `backend/database/seeders/DatabaseSeeder.php`.
2. Add a 4th parent category `'Accessories'` to `Category::insert([...])`.
3. Run `php artisan migrate:fresh --seed` in `/backend`.
4. Verify `'Accessories'` appears in **MySQL Workbench** (`SELECT * FROM categories;`) AND automatically populates inside the React **Category dropdown** and **Filter pill bar**.

### Challenge 2 — Schema Evolution (Migrations & Rollback)

1. Create a new migration to add a nullable `description` column to `products`:
   ```bash
   php artisan make:migration add_description_to_products_table --table=products
   ```
2. Add `$table->text('description')->nullable()->after('name');` in `up()`, and `$table->dropColumn('description');` in `down()`.
3. Update `protected $fillable` in `backend/app/Models/Product.php` to include `'description'`.
4. Run `php artisan migrate`, verify the new column in MySQL Workbench, then test `php artisan migrate:rollback --step=1` and `php artisan migrate` again.

### Challenge 3 — Validation Guard & `422 Unprocessable Entity`

1. Open `backend/app/Http/Controllers/ProductController.php`.
2. Update the `name` validation rule in `store()` to require at least 3 characters:
   ```php
   'name' => 'required|string|min:3|max:120',
   ```
3. In the React UI, submit a 2-letter product name (e.g., `"TV"`).
4. Inspect both the red **`422 Unprocessable Entity`** alert beneath the form and the **`LifecycleTracer`** Raw JSON viewer to confirm Laravel blocked the request before touching MySQL.

### Challenge 4 — Full CRUD Extension (`DELETE /api/products/{id}`)

1. Notice `ProductController@destroy` is already wired to `DELETE /api/products/{product}` in `backend/routes/api.php`.
2. Add a **Delete** button column inside `frontend/src/components/ProductTable.jsx` that calls:
   ```js
   await axiosClient.delete(`/products/${product.id}`);
   ```
3. Remove the deleted product from React state and verify it also disappears permanently in MySQL Workbench after pressing **F5**.

---

## Author Attribution, Disclosure & IT / IP Etiquette Notice

- **Created By:** **Sir Joshua M. Cister** — [https://github.com/jcister](https://github.com/jcister)
- **Unofficial Learning Platform Disclosure:** This web application, starter template repository, and accompanying Week 3 TLA worksheets are **independent supplemental learning materials created by Sir Joshua M. Cister** to support student learning in CC013.23. They are **not an official workbook, textbook, or institutional publication** of the College of Computer Studies (CCS).
- **Intellectual Property (IP) & Attribution:** Intended strictly for educational, non-commercial classroom use. When cloning, forking, or adapting this template repository, retain attribution to the original author ([`github.com/jcister`](https://github.com/jcister)). All third-party frameworks, libraries, and trademarks (Laravel, React, Vite, Axios, MySQL, Laragon) remain the property of their respective owners under their open-source licenses.
- **IT Etiquette, Online Conduct & Data Privacy:**
  - **Git & Security Hygiene:** Never push `.env` files, database passwords, API tokens, or real personal data (PII) to public repositories.
  - **Academic Integrity:** Observe the sample system to learn the pattern, then write, test, and understand your own modifications; properly credit teammates and external references.
  - **Respectful Collaboration:** Use clear, constructive commit messages and follow ethical computing and online etiquette standards in all shared repositories and group submissions.
