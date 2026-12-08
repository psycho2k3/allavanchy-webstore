-- Adds the pre-order system to an existing Allavanchy database:
--   * site_settings.order_mode      'live' (normal checkout) or 'preorder'
--   * site_settings.preorder_note   optional text shown to customers (e.g. the ETA)
--   * orders.order_type             'standard' or 'preorder'
--   * orders.stock_reserved         whether the order currently holds stock
--   * orders.payment_link_sent_at   when the customer was told they can pay
--   * orders.status                 gains the 'Preorder' value
-- Safe to run more than once.

BEGIN;

-- Site settings -----------------------------------------------------------

ALTER TABLE site_settings
    ADD COLUMN IF NOT EXISTS order_mode VARCHAR(20) NOT NULL DEFAULT 'live',
    ADD COLUMN IF NOT EXISTS preorder_note TEXT NOT NULL DEFAULT '';

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'site_settings_order_mode_check'
    ) THEN
        ALTER TABLE site_settings
            ADD CONSTRAINT site_settings_order_mode_check
            CHECK (order_mode IN ('live', 'preorder'));
    END IF;
END $$;

-- Orders ------------------------------------------------------------------

ALTER TABLE orders
    ADD COLUMN IF NOT EXISTS order_type VARCHAR(20) NOT NULL DEFAULT 'standard',
    ADD COLUMN IF NOT EXISTS stock_reserved BOOLEAN NOT NULL DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS payment_link_sent_at TIMESTAMPTZ;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'orders_order_type_check'
    ) THEN
        ALTER TABLE orders
            ADD CONSTRAINT orders_order_type_check
            CHECK (order_type IN ('standard', 'preorder'));
    END IF;
END $$;

-- Cancelled orders already gave their stock back, so they hold none.
UPDATE orders
SET stock_reserved = FALSE
WHERE status = 'Cancelled' AND stock_reserved = TRUE;

-- Allow the new 'Preorder' status.
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;

ALTER TABLE orders
    ADD CONSTRAINT orders_status_check
    CHECK (status IN ('Pending', 'Preorder', 'Processing', 'Shipped', 'Delivered', 'Completed', 'Cancelled', 'Refunded'));

COMMIT;
