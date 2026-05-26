import { useEffect, useState } from 'react';

const API_URL = 'http://localhost:3000/customers';

const emptyForm = { name: '', age: '', location: '' };

export default function App() {
  const [customers, setCustomers] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchCustomers = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Failed to fetch customers');
      const data = await response.json();
      setCustomers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...formData, age: Number(formData.age) };

    try {
      const response = await fetch(editingId ? `${API_URL}/${editingId}` : API_URL, {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error('Failed to save customer');
      setFormData(emptyForm);
      setEditingId(null);
      await fetchCustomers();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (customer) => {
    setFormData({
      name: customer.name,
      age: customer.age.toString(),
      location: customer.location
    });
    setEditingId(customer.id);
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete customer');
      await fetchCustomers();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="container">
      <h1>Customer Data Integration</h1>

      <form onSubmit={handleSubmit} className="card form">
        <h2>{editingId ? 'Edit Customer' : 'Add Customer'}</h2>
        <label>
          Name
          <input name="name" value={formData.name} onChange={handleChange} required />
        </label>
        <label>
          Age
          <input name="age" type="number" value={formData.age} onChange={handleChange} required min="0" />
        </label>
        <label>
          Location
          <input name="location" value={formData.location} onChange={handleChange} required />
        </label>
        <div className="actions">
          <button type="submit">{editingId ? 'Update' : 'Create'}</button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setFormData(emptyForm); }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <section className="card">
        <h2>Customers</h2>
        {loading ? <p>Loading...</p> : null}
        {error ? <p className="error">{error}</p> : null}
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Age</th>
              <th>Location</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id}>
                <td>{customer.name}</td>
                <td>{customer.age}</td>
                <td>{customer.location}</td>
                <td>
                  <button onClick={() => startEdit(customer)}>Edit</button>
                  <button onClick={() => handleDelete(customer.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
