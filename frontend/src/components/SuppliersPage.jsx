import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

export default function SuppliersPage() {
  // Starts completely empty — zero hardcoded mock JSON
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form inputs matching MySQL suppliers columns
  const [companyName, setCompanyName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [city, setCity] = useState('');

  // Feedback states for 422 validation errors and 201 Created success
  const [submitting, setSubmitting] = useState(false);
  const [statusBanner, setStatusBanner] = useState(null); // { type: 'success' | 'error', title: string, detail?: string }
  const [fieldErrors, setFieldErrors] = useState({});

  // Fetch live suppliers from GET /api/suppliers on initial page load
  useEffect(() => {
    let isMounted = true;

    async function fetchSuppliers() {
      try {
        setLoading(true);
        const res = await axiosClient.get('/suppliers');
        if (isMounted) {
          setSuppliers(Array.isArray(res.data) ? res.data : res.data.data ?? []);
        }
      } catch (err) {
        if (isMounted) {
          setStatusBanner({
            type: 'error',
            title: 'Failed to load suppliers',
            detail: err.message || 'Check that Laravel (:8000) and Laragon MySQL (:3306) are running.',
          });
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchSuppliers();
    return () => {
      isMounted = false;
    };
  }, []);

  // Submit new supplier to POST /api/suppliers
  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setStatusBanner(null);
    setFieldErrors({});

    try {
      const res = await axiosClient.post('/suppliers', {
        company_name: companyName,
        contact_email: contactEmail,
        city: city,
      });

      // Prepend newly saved MySQL row to the top of the table
      setSuppliers((prev) => [res.data, ...prev]);

      // Clear inputs & show 201 Created confirmation
      setCompanyName('');
      setContactEmail('');
      setCity('');
      setStatusBanner({
        type: 'success',
        title: `201 Created — "${res.data.company_name}" saved to MySQL!`,
        detail: `Assigned database ID #${res.data.id}. Press F5 to verify persistence.`,
      });
    } catch (err) {
      if (err.response && err.response.status === 422) {
        setFieldErrors(err.response.data.errors || {});
        setStatusBanner({
          type: 'error',
          title: '422 Unprocessable Entity — Validation Failed',
          detail: err.response.data.message || 'Please fix the highlighted fields below.',
        });
      } else {
        setStatusBanner({
          type: 'error',
          title: `Request Error (${err.response?.status || 'Network'})`,
          detail: err.response?.data?.message || err.message,
        });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section style={styles.wrapper}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.heading}>Suppliers Directory</h2>
          <p style={styles.subtitle}>
            Live MySQL data via <code>GET /api/suppliers</code> &amp; <code>POST /api/suppliers</code>
          </p>
        </div>
        <span style={styles.badge}>
          {loading ? 'Loading...' : `${suppliers.length} Suppliers in MySQL`}
        </span>
      </div>

      {/* Add Supplier Form Card — noValidate lets Laravel's 422 guard handle bad inputs */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Add New Supplier</h3>

        {statusBanner && (
          <div
            role="alert"
            style={
              statusBanner.type === 'error' ? styles.errorBanner : styles.successBanner
            }
          >
            <strong>{statusBanner.title}</strong>
            {statusBanner.detail && <div style={{ marginTop: 4 }}>{statusBanner.detail}</div>}
            {statusBanner.type === 'error' && Object.keys(fieldErrors).length > 0 && (
              <ul style={{ margin: '8px 0 0 18px', padding: 0 }}>
                {Object.entries(fieldErrors).map(([field, messages]) => (
                  <li key={field}>
                    <strong>{field}:</strong> {messages.join(', ')}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate style={styles.formGrid}>
          <div style={styles.fieldGroup}>
            <label htmlFor="company_name" style={styles.label}>
              Company Name
            </label>
            <input
              id="company_name"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g., Davao Tech Hub"
              style={{
                ...styles.input,
                borderColor: fieldErrors.company_name ? '#dc2626' : '#cbd5e1',
              }}
            />
            {fieldErrors.company_name && (
              <span style={styles.fieldError}>{fieldErrors.company_name[0]}</span>
            )}
          </div>

          <div style={styles.fieldGroup}>
            <label htmlFor="contact_email" style={styles.label}>
              Contact Email
            </label>
            <input
              id="contact_email"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="e.g., sales@davaotech.ph"
              style={{
                ...styles.input,
                borderColor: fieldErrors.contact_email ? '#dc2626' : '#cbd5e1',
              }}
            />
            {fieldErrors.contact_email && (
              <span style={styles.fieldError}>{fieldErrors.contact_email[0]}</span>
            )}
          </div>

          <div style={styles.fieldGroup}>
            <label htmlFor="city" style={styles.label}>
              City
            </label>
            <input
              id="city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g., Davao City"
              style={{
                ...styles.input,
                borderColor: fieldErrors.city ? '#dc2626' : '#cbd5e1',
              }}
            />
            {fieldErrors.city && (
              <span style={styles.fieldError}>{fieldErrors.city[0]}</span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button type="submit" disabled={submitting} style={styles.button}>
              {submitting ? 'Saving...' : 'Add Supplier'}
            </button>
          </div>
        </form>
      </div>

      {/* Live Suppliers Table */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Registered Suppliers</h3>

        {loading ? (
          <p style={styles.muted}>Fetching live rows from MySQL...</p>
        ) : suppliers.length === 0 ? (
          <p style={styles.muted}>
            No suppliers found. Run <code>php artisan migrate:fresh --seed</code> in /backend.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>ID</th>
                  <th style={styles.th}>Company Name</th>
                  <th style={styles.th}>Contact Email</th>
                  <th style={styles.th}>City</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((supplier) => (
                  <tr key={supplier.id} style={styles.tr}>
                    <td style={styles.td}>#{supplier.id}</td>
                    <td style={{ ...styles.td, fontWeight: 600 }}>{supplier.company_name}</td>
                    <td style={styles.td}>{supplier.contact_email}</td>
                    <td style={styles.td}>{supplier.city}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

const styles = {
  wrapper: { maxWidth: 1080, margin: '24px auto', padding: '0 16px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 },
  heading: { margin: 0, fontSize: '1.5rem' },
  subtitle: { margin: '4px 0 0', opacity: 0.8, fontSize: '0.9rem' },
  badge: { padding: '6px 12px', borderRadius: 999, background: '#1e293b', color: '#f8fafc', fontSize: '0.85rem', fontWeight: 600 },
  card: { background: '#ffffff', color: '#0f172a', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20, marginBottom: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },
  cardTitle: { margin: '0 0 14px', fontSize: '1.1rem' },
  errorBanner: { background: '#fef2f2', color: '#991b1b', border: '1px solid #f87171', borderRadius: 8, padding: 12, marginBottom: 16, fontSize: '0.9rem' },
  successBanner: { background: '#ecfdf5', color: '#065f46', border: '1px solid #34d399', borderRadius: 8, padding: 12, marginBottom: 16, fontSize: '0.9rem' },
  formGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 },
  fieldGroup: { display: 'flex', flexDirection: 'column', gap: 4 },
  label: { fontSize: '0.85rem', fontWeight: 600, color: '#334155' },
  input: { padding: '9px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.95rem', background: '#fff', color: '#0f172a' },
  fieldError: { color: '#dc2626', fontSize: '0.8rem', fontWeight: 500 },
  button: { width: '100%', padding: '10px 16px', borderRadius: 8, border: 'none', background: '#2563eb', color: '#ffffff', fontWeight: 600, fontSize: '0.95rem', cursor: 'pointer' },
  table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
  th: { padding: '10px 12px', borderBottom: '2px solid #e2e8f0', fontSize: '0.85rem', textTransform: 'uppercase', color: '#475569' },
  tr: { borderBottom: '1px solid #f1f5f9' },
  td: { padding: '10px 12px', fontSize: '0.95rem' },
  muted: { color: '#64748b', margin: 0 },
};