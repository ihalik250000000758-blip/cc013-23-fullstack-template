import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

/**
 * ProductForm — Sends POST /api/products to Laravel (Head Chef)
 *
 * Classroom Demo Note:
 * This form intentionally uses `noValidate` so the browser does NOT block
 * empty names or negative prices. That lets us trigger Laravel's automatic
 * `422 Unprocessable Entity` JSON validation response live in class!
 */
export default function ProductForm({ categories, onProductCreated }) {
  const [categoryId, setCategoryId] = useState('');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Auto-select the first category once GET /api/categories finishes loading
  useEffect(() => {
    if (categories.length > 0 && !categoryId) {
      setCategoryId(String(categories[0].id));
    }
  }, [categories, categoryId]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setValidationErrors(null);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      // Send JSON payload to POST http://127.0.0.1:8000/api/products
      const response = await axiosClient.post('/products', {
        category_id: categoryId === '' ? '' : Number(categoryId),
        name,
        price,
        stock,
      });

      const createdProduct = response.data;
      setSuccessMessage(
        `201 Created — Saved "${createdProduct.name}" (ID #${createdProduct.id}) to MySQL!`
      );

      // Clear text fields so another product can be entered cleanly
      setName('');
      setPrice('');
      setStock('');

      // Notify App.jsx to prepend the newly saved MySQL row
      if (onProductCreated) {
        onProductCreated(createdProduct);
      }
    } catch (error) {
      if (error.response?.status === 422) {
        // Laravel's automatic validation error bag (422 Unprocessable Entity)
        setErrorMessage(
          error.response.data?.message || 'Validation failed (422 Unprocessable Entity).'
        );
        setValidationErrors(error.response.data?.errors || {});
      } else {
        setErrorMessage(
          'Could not reach Laravel API. Confirm `php artisan serve` is running on http://127.0.0.1:8000.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card form-card">
      <div className="card-heading">
        <span className="eyebrow">WRITE TO MYSQL</span>
        <h2 className="section-title">Add Product</h2>
        <p className="muted-text">
          Sends <code>POST /api/products</code>. Try submitting an empty name or negative price to
          see Laravel&apos;s <strong>422 Validation Guard</strong>.
        </p>
      </div>

      {/* noValidate lets invalid values reach Laravel so we can inspect 422 JSON */}
      <form onSubmit={handleSubmit} noValidate className="product-form">
        <div className="form-group">
          <label htmlFor="category_id">Category (Parent Table)</label>
          <select
            id="category_id"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            disabled={categories.length === 0}
          >
            {categories.length === 0 ? (
              <option value="">Loading categories from MySQL...</option>
            ) : (
              categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))
            )}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="name">Product Name</label>
          <input
            id="name"
            type="text"
            placeholder="e.g. UIC Mechanical Keyboard"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="price">Price (₱)</label>
            <input
              id="price"
              type="text"
              inputMode="decimal"
              placeholder="e.g. 2499"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="stock">Stock</label>
            <input
              id="stock"
              type="text"
              inputMode="numeric"
              placeholder="e.g. 10"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
          {submitting ? 'Sending POST /api/products...' : 'Save Product to MySQL'}
        </button>
      </form>

      {/* 201 Created Feedback */}
      {successMessage && (
        <div className="alert alert-success" role="status">
          <strong>{successMessage}</strong>
          <div className="alert-sub">Press F5 to verify it survives a full page reload!</div>
        </div>
      )}

      {/* 422 Unprocessable Entity Feedback */}
      {errorMessage && (
        <div className="alert alert-error" role="alert">
          <div className="alert-title">
            <span className="status-badge badge-422">422</span> {errorMessage}
          </div>
          {validationErrors && Object.keys(validationErrors).length > 0 && (
            <ul className="error-list">
              {Object.entries(validationErrors).map(([field, messages]) => (
                <li key={field}>
                  <code>{field}</code>: {messages.join(' ')}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
