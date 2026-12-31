import { useEffect, useState } from 'react';
import './App.css';

const API = 'http://localhost:5000/api';

export default function App() {
  const [inventory, setInventory] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

  const [newItem, setNewItem] = useState({
    item_name: '',
    sku: '',
    stock_qty: 10,
    unit_price: '',
  });

  const [newBooking, setNewBooking] = useState({
    customer_name: '',
    phone: '',
    service_type: '',
    booking_date: '',
    inventory_id: '',
    qty_used: 1,
  });

  const fetchData = async () => {
    try {
      const [invRes, bookRes] = await Promise.all([
        fetch(`${API}/inventory`),
        fetch(`${API}/bookings`),
      ]);
      setInventory(await invRes.json());
      setBookings(await bookRes.json());
    } catch {
      setError('Could not connect to backend API.');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddInventory = async (e) => {
    e.preventDefault();
    setError('');
    const res = await fetch(`${API}/inventory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newItem),
    });
    if (!res.ok) {
      const data = await res.json();
      return setError(data.error);
    }
    setNewItem({ item_name: '', sku: '', stock_qty: 10, unit_price: '' });
    fetchData();
  };

  const handleAddBooking = async (e) => {
    e.preventDefault();
    setError('');
    const res = await fetch(`${API}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newBooking),
    });
    if (!res.ok) {
      const data = await res.json();
      return setError(data.error);
    }
    setNewBooking({
      customer_name: '',
      phone: '',
      service_type: '',
      booking_date: '',
      inventory_id: '',
      qty_used: 1,
    });
    fetchData();
  };

  const handleStatusChange = async (id, status) => {
    await fetch(`${API}/bookings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    fetchData();
  };

  return (
    <div className="container">
      <h1>Service Booking & Inventory</h1>
      {error && <div className="error">{error}</div>}

      <div className="grid">
        <section className="card">
          <h2>New Service Booking</h2>
          <form onSubmit={handleAddBooking}>
            <input
              placeholder="Customer Name"
              required
              value={newBooking.customer_name}
              onChange={(e) => setNewBooking({ ...newBooking, customer_name: e.target.value })}
            />
            <input
              placeholder="Phone Number"
              required
              value={newBooking.phone}
              onChange={(e) => setNewBooking({ ...newBooking, phone: e.target.value })}
            />
            <input
              placeholder="Service Type (e.g., AC Repair)"
              required
              value={newBooking.service_type}
              onChange={(e) => setNewBooking({ ...newBooking, service_type: e.target.value })}
            />
            <input
              type="date"
              required
              value={newBooking.booking_date}
              onChange={(e) => setNewBooking({ ...newBooking, booking_date: e.target.value })}
            />
            <select
              value={newBooking.inventory_id}
              onChange={(e) => setNewBooking({ ...newBooking, inventory_id: e.target.value })}
            >
              <option value="">-- No Part Required --</option>
              {inventory.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.item_name} (Stock: {item.stock_qty})
                </option>
              ))}
            </select>
            <input
              type="number"
              min="1"
              placeholder="Qty Used"
              value={newBooking.qty_used}
              onChange={(e) => setNewBooking({ ...newBooking, qty_used: e.target.value })}
            />
            <button type="submit">Create Booking</button>
          </form>
        </section>

        <section className="card">
          <h2>Add Inventory Item</h2>
          <form onSubmit={handleAddInventory}>
            <input
              placeholder="Item Name"
              required
              value={newItem.item_name}
              onChange={(e) => setNewItem({ ...newItem, item_name: e.target.value })}
            />
            <input
              placeholder="SKU (e.g., INV-004)"
              required
              value={newItem.sku}
              onChange={(e) => setNewItem({ ...newItem, sku: e.target.value })}
            />
            <input
              type="number"
              min="0"
              placeholder="Stock Quantity"
              required
              value={newItem.stock_qty}
              onChange={(e) => setNewItem({ ...newItem, stock_qty: e.target.value })}
            />
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="Unit Price (₹)"
              required
              value={newItem.unit_price}
              onChange={(e) => setNewItem({ ...newItem, unit_price: e.target.value })}
            />
            <button type="submit">Add Item</button>
          </form>
        </section>
      </div>

      <section className="card">
        <h2>Bookings</h2>
        <table>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Service</th>
              <th>Date</th>
              <th>Part Used</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id}>
                <td>{b.customer_name} ({b.phone})</td>
                <td>{b.service_type}</td>
                <td>{new Date(b.booking_date).toLocaleDateString()}</td>
                <td>{b.item_name ? `${b.item_name} × ${b.qty_used}` : 'None'}</td>
                <td>
                  <select
                    value={b.status}
                    onChange={(e) => handleStatusChange(b.id, e.target.value)}
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card">
        <h2>Current Inventory</h2>
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th>Item</th>
              <th>Price</th>
              <th>Stock</th>
            </tr>
          </thead>
          <tbody>
            {inventory.map((i) => (
              <tr key={i.id} className={i.stock_qty <= 5 ? 'low-stock' : ''}>
                <td>{i.sku}</td>
                <td>{i.item_name}</td>
                <td>₹{i.unit_price}</td>
                <td>{i.stock_qty} {i.stock_qty <= 5 ? '(Low)' : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}