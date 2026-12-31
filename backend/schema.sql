-- 1. Inventory Table (spare parts, tools, or consumables)
CREATE TABLE inventory (
    id SERIAL PRIMARY KEY,
    item_name VARCHAR(100) NOT NULL,
    sku VARCHAR(50) UNIQUE NOT NULL,
    stock_qty INT NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
    unit_price NUMERIC(10, 2) NOT NULL
);

-- 2. Service Bookings Table
CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    service_type VARCHAR(100) NOT NULL,
    booking_date DATE NOT NULL,
    inventory_id INT REFERENCES inventory(id) ON DELETE SET NULL,
    qty_used INT NOT NULL DEFAULT 1,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending', -- Pending | In Progress | Completed
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sample Data
INSERT INTO inventory (item_name, sku, stock_qty, unit_price) VALUES
('AC Filter', 'INV-001', 15, 450.00),
('Thermal Paste', 'INV-002', 25, 180.00),
('Power Adapter 65W', 'INV-003', 8, 1200.00);