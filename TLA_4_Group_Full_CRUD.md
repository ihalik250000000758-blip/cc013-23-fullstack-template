# TLA 4 (Group) — Week 3 Full CRUD Project
## Full CRUD Implementation (`Create`, `Read`, `Update`, `Delete`) in Laravel + React + MySQL

**Course:** CC013.23 — Web Applications Development 2  
**Author & Creator:** Sir Joshua M. Cister ([https://github.com/jcister](https://github.com/jcister))  
**Activity Type:** Group Laboratory Project (Existing Group • 90 Minutes)  
**Starter Template Repository:** `https://github.com/jcister/cc013-23-fullstack-template.git` (Laravel REST API + React/Vite + Laragon MySQL)

> **Disclosure & Notice:** This worksheet and companion interactive platform are independent supplemental learning materials created by **Sir Joshua M. Cister** ([`github.com/jcister`](https://github.com/jcister)) and are **not an official workbook or institutional publication** of the College of Computer Studies (CCS). Provided for educational, non-commercial use under standard IT etiquette, academic integrity, and IP attribution protocols.

---

### Existing Group Roster & Role Assignment

*Work with your **existing group** and assign the following roles among your members:*

| Member Name | Assigned Role | Contribution Verified (Initials) |
| :--- | :--- | :--- |
| | **Backend / Database Lead** *(Migrations, Models, Seeders, Validation)* | |
| | **API & Controller Lead** *(REST Endpoints, `PUT`/`DELETE`, Tests)* | |
| | **Frontend CRUD UI Lead** *(React Edit Modal/Form, Delete Action, State Sync)* | |
| *(Optional)* | **QA & Git Hygiene Lead** *(F5 Testing, `422` Edge Cases, Git Commits/README)* | |

**Section / Schedule:** ______________________ &nbsp;&nbsp; **Date:** ______________ &nbsp;&nbsp; **Group Score:** **___ / 30**

---

## 1. Learning Outcomes

Following **Steps 4, 5, 6, and 8 of the Architecture Simulator (9 Steps • CRUD)** inside `http://127.0.0.1:5173`, your existing group will collaborate to:
- **Verify & Harden** complete RESTful CRUD backend endpoints (`GET`, `POST`, `PUT/PATCH`, `DELETE`) in Laravel using Eloquent Route Model Binding and server-side `422` validation.
- **Implement** interactive **Update (Edit)** and **Delete** workflows in React (`ProductTable.jsx` & `App.jsx`) synced cleanly with live MySQL rows via `axiosClient.js`.
- **Demonstrate** live telemetry (`200 OK`, `201 Created`, `422 Unprocessable Entity`) in `LifecycleTracer` + Chrome DevTools and prove all 4 CRUD mutations survive **F5** browser reloads.
- **Practice** ethical IT collaboration and Git hygiene (descriptive commits, zero committed `.env` / `vendor/` / `node_modules/`).

---

## 2. Full CRUD Architecture Map (Reference Step 8 in Simulator)

| CRUD Operation | HTTP Verb & Endpoint | Laravel Head Chef Method | Expected Status | React State Sync Pattern |
| :--- | :--- | :--- | :--- | :--- |
| **C — Create** | `POST /api/products` | `ProductController@store` | `201 Created` *(or `422`)* | `setProducts(prev => [created, ...prev])` |
| **R — Read** | `GET /api/products` | `ProductController@index` | `200 OK` | `setProducts(response.data)` |
| **U — Update** | `PUT /api/products/{id}` | `ProductController@update` | `200 OK` *(or `422`)* | `setProducts(prev => prev.map(p => p.id === id ? updated : p))` |
| **D — Delete** | `DELETE /api/products/{id}` | `ProductController@destroy` | `200 OK` | `setProducts(prev => prev.filter(p => p.id !== id))` |

---

## 3. Step-by-Step Group Implementation Procedure

### Phase 1 — Backend CRUD Verification & Hardening *(Backend & API Leads)*

#### Step 1: Inspect the Pre-Wired Full CRUD Routes
- **File Path:** `backend/routes/api.php`
- **Terminal 1 (`/backend`):**
  ```bash
  php artisan route:list --path=api
  ```
- **Checkpoint:** `[ ]` Confirm all 6 routes exist, specifically:
  - `GET|HEAD api/products` → `ProductController@index`
  - `POST api/products` → `ProductController@store`
  - `PUT|PATCH api/products/{product}` → `ProductController@update`
  - `DELETE api/products/{product}` → `ProductController@destroy`

#### Step 2: Review & Strengthen `update()` and `destroy()` in `ProductController.php`
- **File Path:** `backend/app/Http/Controllers/ProductController.php`
- **Task:** Inspect `update()` and `destroy()`. Upgrade `update()` validation so editing a product requires non-empty `name` (`min:3`), non-negative `price`, and integer `stock`:
  ```php
  public function update(Request $request, Product $product): JsonResponse
  {
      $data = $request->validate([
          'category_id' => 'required|exists:categories,id',
          'name'        => 'required|string|min:3|max:120',
          'price'       => 'required|numeric|min:0',
          'stock'       => 'required|integer|min:0',
      ]);

      $product->update($data);

      return response()->json($product->load('category'), 200);
  }

  public function destroy(Product $product): JsonResponse
  {
      $product->delete();

      return response()->json([
          'message'    => 'Product deleted successfully.',
          'deleted_id' => $product->id,
      ], 200);
  }
  ```
- **Checkpoint:** `[ ]` Run `php artisan test` (or `php vendor/phpunit/phpunit/phpunit`) and confirm all tests pass!

---

### Phase 2 — Frontend Full CRUD Wiring (`Update` & `Delete`) *(Frontend UI Lead)*

#### Step 3: Add `onProductUpdated` and `onProductDeleted` Handlers in `App.jsx`
- **File Path:** `frontend/src/App.jsx`
- **Task:** Right below `handleProductCreated`, add two clean React state handlers and pass them to `<ProductTable />`:
  ```jsx
  function handleProductUpdated(updatedProduct) {
    setProducts((prev) =>
      prev.map((item) => (item.id === updatedProduct.id ? updatedProduct : item))
    );
  }

  function handleProductDeleted(deletedId) {
    setProducts((prev) => prev.filter((item) => item.id !== deletedId));
  }
  ```
  Update the `<ProductTable />` JSX in `App.jsx`:
  ```jsx
  <ProductTable
    products={products}
    categories={categories}
    loading={loading}
    loadError={loadError}
    onProductUpdated={handleProductUpdated}
    onProductDeleted={handleProductDeleted}
  />
  ```
- **Checkpoint:** `[ ]` Confirm `App.jsx` compiles cleanly in Vite with zero console warnings.

#### Step 4: Implement Inline Edit (`PUT`) & Delete (`DELETE`) in `ProductTable.jsx`
- **File Path:** `frontend/src/components/ProductTable.jsx`
- **Task:**
  - Import `axiosClient` at the top: `import axiosClient from '../api/axiosClient';`
  - Accept `onProductUpdated` and `onProductDeleted` in props.
  - Add editing state:
    ```jsx
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({ category_id: '', name: '', price: '', stock: '' });
    const [editError, setEditError] = useState('');
    ```
  - Add three handlers inside `ProductTable`:
    ```jsx
    function startEdit(product) {
      setEditingId(product.id);
      setEditError('');
      setEditForm({
        category_id: String(product.category_id),
        name: product.name,
        price: String(product.price),
        stock: String(product.stock),
      });
    }

    async function handleSaveUpdate(id) {
      setEditError('');
      try {
        const res = await axiosClient.put(`/products/${id}`, {
          category_id: Number(editForm.category_id),
          name: editForm.name,
          price: editForm.price,
          stock: editForm.stock,
        });
        if (onProductUpdated) onProductUpdated(res.data);
        setEditingId(null);
      } catch (err) {
        if (err.response?.status === 422) {
          setEditError(err.response.data?.message || '422 Validation failed while updating.');
        }
      }
    }

    async function handleDelete(product) {
      if (!window.confirm(`Delete "${product.name}" from MySQL permanently?`)) return;
      await axiosClient.delete(`/products/${product.id}`);
      if (onProductDeleted) onProductDeleted(product.id);
    }
    ```
  - Add an **`Actions`** column (`<th>Actions</th>`) to `.products-table`:
    - When `editingId === product.id`, render inline `<input>` / `<select>` controls plus **Save (`PUT`)** and **Cancel** buttons.
    - Otherwise, render **Edit** (`startEdit(product)`) and **Delete** (`handleDelete(product)`) buttons.
    - Render `{editError && <div className="alert alert-error">{editError}</div>}` above the table so invalid updates showcase **`422 Unprocessable Entity`**!
- **Checkpoint:** `[ ]` Clicking **Edit** → changing price → clicking **Save** shows **`PUT 200 OK`** in `LifecycleTracer`!

---

### Phase 3 — Group Domain Extension *(Full Existing Team Collaboration)*

#### Step 5: Extend Full CRUD to `Suppliers` *(or Instructor-Approved Table)*
Apply the exact same Full CRUD (`GET`, `POST`, `PUT`, `DELETE` + `422` validation) to your `suppliers` resource from TLA 3 (or an instructor-approved group table linked to a parent table):
- [ ] `SupplierController.php` implements `index()`, `store()`, `update()`, and `destroy()`.
- [ ] `SuppliersPage.jsx` supports creating, listing, editing (`PUT /api/suppliers/{id}`), and deleting (`DELETE /api/suppliers/{id}`) rows live in MySQL.

---

### Phase 4 — Full CRUD QA & F5 Persistence Testing *(QA & Git Hygiene Lead)*

Open Chrome with **DevTools → Network → Fetch/XHR** and `LifecycleTracer` visible:
- [ ] **Create (`POST`):** Add `"CCS Studio Headset"`, price `1850`, stock `15` → verify **`201 Created`**. *(Screenshot #1)*
- [ ] **Update Invalid (`PUT 422`):** Click **Edit** on `"CCS Studio Headset"`, set price to `-100` or name to `"A"`, click **Save** → verify red **`422 Unprocessable Entity`** blocks MySQL update. *(Screenshot #2)*
- [ ] **Update Valid (`PUT 200`):** Change price to `1999`, stock to `20`, click **Save** → verify **`200 OK`** in `LifecycleTracer`, press **F5**, and confirm updated values survive reload + appear in MySQL. *(Screenshot #3)*
- [ ] **Delete (`DELETE 200`):** Click **Delete** on a staging product, confirm dialog → verify **`200 OK`** (`DELETE /api/products/{id}`), press **F5**, and confirm row count dropped permanently in MySQL. *(Screenshot #4)*
- [ ] **Git Hygiene Check:** Run `git log --oneline -n 5` and `git status` in `/backend` → confirm meaningful team commits and ZERO `.env`, `vendor/`, or `node_modules/` files tracked. *(Screenshot #5)*

---

## 4. Group Reflection Questions

- **Question A:** Why do we use `.map()` to update React state after a `PUT` request, but `.filter()` after a `DELETE` request?
  > *Answer:* ___________________________________________________________________________

- **Question B:** Explain how Laravel's **Route Model Binding** (`public function update(Request $request, Product $product)`) works when React calls `PUT /api/products/12`. What HTTP status is returned if product ID `9999` does not exist?
  > *Answer:* ___________________________________________________________________________

- **Question C:** How did your existing group divide work across Git commits while keeping `.env` secrets private and avoiding merge conflicts?
  > *Answer:* ___________________________________________________________________________

---

## 5. Group Grading Rubric (30 Points)

Upload to **TLA 4** on Google Classroom *(one submission per existing group; list all member names)*:

| Criteria | Excellent (6 pts) | Proficient (4 pts) | Needs Work (2 pts) |
| :--- | :--- | :--- | :--- |
| **Backend Full CRUD & Validation** | `index`, `store`, `update`, `destroy` all work cleanly with strict `422` validation and proper `200`/`201` codes. | All 4 endpoints work, minor validation gaps on `update`. | Missing `update` or `destroy`, or `500` errors. |
| **Frontend Update (`PUT`) UX** | Inline edit or modal updates MySQL via `PUT`, displays `422` errors cleanly, and syncs React state via `.map()`. | Updates DB but requires manual refresh or misses `422` feedback. | Edit UI broken or hardcoded. |
| **Frontend Delete (`DELETE`) UX** | Delete includes confirmation, calls `DELETE`, removes row via `.filter()`, and persists across `F5`. | Deletes from DB but lacks confirmation or immediate UI sync. | Delete fails or does not persist. |
| **Group Extension (2nd Resource)** | Full CRUD successfully extended to `Suppliers` (or approved table) with clean relational structure. | Partial CRUD on 2nd resource (e.g., only Read + Create). | Extension missing or broken. |
| **QA Proofs, Git Hygiene & Etiquette** | All 5 screenshots, accurate reflections, balanced team roles, clean `git status` (no `.env`/`vendor/`), proper IP attribution. | Minor missing proof or uneven commit history. | Pushed `.env`, missing screenshots, or no role division. |

---

*Supplemental Learning Material created by **Sir Joshua M. Cister** ([https://github.com/jcister](https://github.com/jcister)). Not an official CCS workbook. Follow academic honesty, open-source license respect, and secure Git etiquette.*
