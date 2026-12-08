const db = require("../config/database");
const {
    shouldRestoreStockOnCancel,
    shouldReserveStockOnReopen,
    getPaymentLinkBlocker
} = require("../utils/preorder");

const httpError = (status, message) => {
    const error = new Error(message);
    error.status = status;
    return error;
};

// Takes the stock for every item of an order (all sizes of a product
// combined). Throws a 409 if any product no longer has enough. Items whose
// product was deleted (product_id NULL) are skipped. Must run inside a
// transaction on `client`.
const reserveOrderStock = async (client, orderId) => {
    const items = await client.query(
        `
        SELECT product_id, MIN(product_name) AS product_name, SUM(quantity)::int AS quantity
        FROM order_items
        WHERE order_id = $1 AND product_id IS NOT NULL
        GROUP BY product_id
        ORDER BY product_id ASC
        `,
        [orderId]
    );

    for (const item of items.rows) {
        const reserved = await client.query(
            `
            UPDATE products
            SET stock = stock - $1, updated_at = NOW()
            WHERE id = $2 AND stock >= $1
            RETURNING id
            `,
            [item.quantity, item.product_id]
        );

        if (reserved.rows.length === 0) {
            throw httpError(409, `${item.product_name} does not have enough stock`);
        }
    }
};

const AdminOrder = {
    async getAll({ page = 1, limit = 20, search, status } = {}) {
        const offset = (page - 1) * limit;
        const values = [];
        const filters = [];

        if (search) {
            values.push(`%${search}%`);
            filters.push(`(u.email ILIKE $${values.length} OR u.name ILIKE $${values.length})`);
        }

        if (status) {
            values.push(status);
            filters.push(`o.status = $${values.length}`);
        }

        const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
        values.push(limit, offset);

        const orders = await db.query(
            `
            SELECT
                o.id,
                o.user_id,
                o.total,
                o.status,
                o.payment_status,
                o.order_type,
                o.payment_link_sent_at,
                o.created_at,
                u.name AS customer_name,
                u.email AS customer_email
            FROM orders o
            LEFT JOIN users u ON u.id = o.user_id
            ${whereClause}
            ORDER BY o.created_at DESC
            LIMIT $${values.length - 1} OFFSET $${values.length}
            `,
            values
        );

        const total = await db.query(
            `
            SELECT COUNT(*)::int AS count
            FROM orders o
            LEFT JOIN users u ON u.id = o.user_id
            ${whereClause}
            `,
            values.slice(0, -2)
        );

        return {
            data: orders.rows,
            pagination: {
                page,
                limit,
                total: total.rows[0].count,
                pages: Math.ceil(total.rows[0].count / limit)
            }
        };
    },

    async getById(id) {
        const result = await db.query(
            `
            SELECT
                o.*,
                u.name AS customer_name,
                u.email AS customer_email
            FROM orders o
            LEFT JOIN users u ON u.id = o.user_id
            WHERE o.id = $1
            `,
            [id]
        );

        const order = result.rows[0];

        if (!order) return null;

        const items = await db.query(
            `
            SELECT id, product_id, product_name, size, quantity, price
            FROM order_items
            WHERE order_id = $1
            ORDER BY id ASC
            `,
            [id]
        );

        return {
            ...order,
            items: items.rows
        };
    },

    /*
     * Cancelling an order releases its stock (only if it holds any: a
     * pre-order that has not been released holds none); re-opening a
     * cancelled order reserves it again. Both happen in the same
     * transaction as the status change. Items whose product was deleted
     * (product_id NULL) are skipped.
     */
    async updateStatus(id, status) {
        const client = await db.connect();

        try {
            await client.query("BEGIN");

            const current = await client.query(
                `
                SELECT id, status, order_type, stock_reserved, payment_link_sent_at
                FROM orders
                WHERE id = $1
                FOR UPDATE
                `,
                [id]
            );

            const order = current.rows[0];

            if (!order) {
                await client.query("ROLLBACK");
                return null;
            }

            const wasCancelled = order.status === "Cancelled";
            const isCancelled = status === "Cancelled";
            let stockReserved = order.stock_reserved;

            if (!wasCancelled && isCancelled) {
                if (shouldRestoreStockOnCancel(order)) {
                    await client.query(
                        `
                        UPDATE products p
                        SET stock = p.stock + oi.quantity, updated_at = NOW()
                        FROM (
                            SELECT product_id, SUM(quantity)::int AS quantity
                            FROM order_items
                            WHERE order_id = $1 AND product_id IS NOT NULL
                            GROUP BY product_id
                        ) oi
                        WHERE p.id = oi.product_id
                        `,
                        [id]
                    );
                }

                stockReserved = false;
            }

            if (wasCancelled && !isCancelled && shouldReserveStockOnReopen(order)) {
                await reserveOrderStock(client, id);
                stockReserved = true;
            }

            const result = await client.query(
                `
                UPDATE orders
                SET status = $1, stock_reserved = $3, updated_at = NOW()
                WHERE id = $2
                RETURNING *
                `,
                [status, id, stockReserved]
            );

            await client.query("COMMIT");

            return result.rows[0];
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    },

    /*
     * Opens payment for a pre-order: reserves its stock (409 if there is not
     * enough), stamps payment_link_sent_at, then calls `notify(order)` to
     * email the customer. Everything is in one transaction, so if the email
     * cannot be sent nothing changes and the admin can try again. Calling it
     * again for an order that was already released just re-sends the email.
     */
    async releasePayment(id, notify) {
        const client = await db.connect();

        try {
            await client.query("BEGIN");

            const found = await client.query(
                `
                SELECT o.*, u.name AS customer_name, u.email AS customer_email
                FROM orders o
                LEFT JOIN users u ON u.id = o.user_id
                WHERE o.id = $1
                FOR UPDATE OF o
                `,
                [id]
            );

            const order = found.rows[0];
            const blocker = getPaymentLinkBlocker(order);

            if (blocker) {
                throw httpError(blocker.status, blocker.message);
            }

            if (!order.customer_email) {
                throw httpError(400, "This customer has no email address");
            }

            if (!order.stock_reserved) {
                await reserveOrderStock(client, id);
            }

            const updated = await client.query(
                `
                UPDATE orders
                SET stock_reserved = TRUE, payment_link_sent_at = NOW(), updated_at = NOW()
                WHERE id = $1
                RETURNING *
                `,
                [id]
            );

            const released = {
                ...updated.rows[0],
                customer_name: order.customer_name,
                customer_email: order.customer_email
            };

            await notify(released);

            await client.query("COMMIT");

            return released;
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }
};

module.exports = AdminOrder;
