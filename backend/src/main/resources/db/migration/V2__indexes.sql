CREATE INDEX idx_products_category_active_created ON products(category_id, active, created_at);
CREATE INDEX idx_products_price ON products(price);
CREATE INDEX idx_orders_user_created ON orders(user_id, created_at);
CREATE INDEX idx_orders_status_created ON orders(status, created_at);
CREATE INDEX idx_order_items_order ON order_items(order_id);
