import { useState } from 'react';

/**
 * ProductTable — Displays live MySQL rows returned by GET /api/products
 *
 * Includes a client-side Category filter pill bar using JavaScript's `.filter()`
 * to bridge students' Web Dev 1 knowledge into our 3-tier full-stack app.
 */
export default function ProductTable({ products, categories, loading, loadError }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Client-side filter using standard Array.prototype.filter()
  const filteredProducts =
    selectedCategory === 'All'
      ? products
      : products.filter((product) => product.category?.name === selectedCategory);

  return (
    <section className="card table-card">
      <div className="table-header">
        <div>
          <span className="eyebrow">LIVE MYSQL ROWS (GET /api/products)</span>
          <h2 className="section-title">
            Products Inventory{' '}
            <span className="count-pill">{filteredProducts.length} rows</span>
          </h2>
        </div>

        {/* Category Filter Pill Bar */}
        <div className="filter-bar" role="group" aria-label="Filter products by category">
          <button
            type="button"
            className={`filter-pill ${selectedCategory === 'All' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('All')}
          >
            All ({products.length})
          </button>

          {categories.map((cat) => {
            const count = products.filter((p) => p.category?.name === cat.name).length;
            return (
              <button
                key={cat.id}
                type="button"
                className={`filter-pill ${selectedCategory === cat.name ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.name)}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {loadError && (
        <div className="alert alert-error" role="alert">
          <strong>API Connection Error:</strong> {loadError}
        </div>
      )}

      {loading ? (
        <div className="table-state">Fetching live rows from Laravel API (:8000)...</div>
      ) : filteredProducts.length === 0 ? (
        <div className="table-state">
          No products found. Run <code>php artisan migrate:fresh --seed</code> in{' '}
          <code>/backend</code> to populate 25 staging products.
        </div>
      ) : (
        <div className="table-wrap">
          <table className="products-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Product Name</th>
                <th>Category</th>
                <th className="num-col">Price (₱)</th>
                <th className="num-col">Stock</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td className="id-cell">#{product.id}</td>
                  <td className="name-cell">{product.name}</td>
                  <td>
                    <span className="category-tag">
                      {product.category?.name || `Cat #${product.category_id}`}
                    </span>
                  </td>
                  <td className="num-col price-cell">
                    ₱
                    {Number(product.price).toLocaleString('en-PH', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="num-col">
                    <span
                      className={`stock-pill ${
                        Number(product.stock) <= 10 ? 'stock-low' : 'stock-ok'
                      }`}
                    >
                      {product.stock}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
