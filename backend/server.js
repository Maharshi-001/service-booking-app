const express = require('express');
const cors = require('cors');
const pool = require('./db');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// ---------- INVENTORY ROUTES ----------

// Get all inventory items
app.get('/api/inventory', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM inventory ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add a new inventory item
app.post('/api/inventory', async (req, res) => {
  const { item_name, sku, stock_qty, unit_price } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO inventory (item_name, sku, stock_qty, unit_price)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [item_name, sku, Number(stock_qty), Number(unit_price)]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ---------- BOOKING ROUTES ----------

// Get all bookings (with inventory item name)
app.get('/api/bookings', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT b.*, i.item_name, i.sku
      FROM bookings b
      LEFT JOIN inventory i ON b.inventory_id = i.id
      ORDER BY b.id DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a booking AND automatically deduct inventory in a DB transaction
app.post('/api/bookings', async (req, res) => {
  const { customer_name, phone, service_type, booking_date, inventory_id, qty_used } = req.body;
  const qty = Number(qty_used) || 1;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    if (inventory_id) {
      const invRes = await client.query(
        'UPDATE inventory SET stock_qty = stock_qty - $1 WHERE id = $2 AND stock_qty >= $1 RETURNING *',
        [qty, Number(inventory_id)]
      );
      if (invRes.rows.length === 0) {
        throw new Error('Insufficient stock for the selected inventory item.');
      }
    }

    const bookingRes = await client.query(
      `INSERT INTO bookings (customer_name, phone, service_type, booking_date, inventory_id, qty_used)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [customer_name, phone, service_type, booking_date, inventory_id || null, qty]
    );

    await client.query('COMMIT');
    res.status(201).json(bookingRes.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

// Update booking status
app.patch('/api/bookings/:id', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const result = await pool.query(
      'UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));